/*
==========================================================
 SwimTimer
 firebase.js
 Part 1
 Firebase / Firestore 初期化
==========================================================
*/

/* ======================================================
   Firebase SDK
====================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    initializeFirestore,
    persistentLocalCache,
    persistentMultipleTabManager,
    getFirestore,
    doc,
    collection,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    addDoc,
    onSnapshot,
    serverTimestamp,
    writeBatch,
    runTransaction
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

/* ======================================================
   Firebase Config
====================================================== */

const firebaseConfig = {
  apiKey: "AIzaSyCGRwPvn1I5jayFt17kNY74dEI0tSyPgxU",
  authDomain: "swimtimer2-d66d4.firebaseapp.com",
  projectId: "swimtimer2-d66d4",
  storageBucket: "swimtimer2-d66d4.firebasestorage.app",
  messagingSenderId: "163581866642",
  appId: "1:163581866642:web:a3e1741d6e46d6bc8cec4b"
};


/* ======================================================
   Firebase Initialize
====================================================== */

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);



/* ======================================================
   Firestore Paths
====================================================== */

/*
Database

meet
 └ current
     ├ distance
     ├ status
     ├ started
     ├ startTime
     ├ createdAt
     ├ updatedAt
     └ lanes
         ├ lane1
         ├ lane2
         ├ lane3
         ├ lane4
         ├ lane5
         └ lane6
*/


/* current document */

const meetRef = doc(db, "meet", "current");


/* lanes collection */

const laneCollectionRef = collection(meetRef, "lanes");


/* lane document references */

const lane1Ref = doc(laneCollectionRef, "lane1");

const lane2Ref = doc(laneCollectionRef, "lane2");

const lane3Ref = doc(laneCollectionRef, "lane3");

const lane4Ref = doc(laneCollectionRef, "lane4");

const lane5Ref = doc(laneCollectionRef, "lane5");

const lane6Ref = doc(laneCollectionRef, "lane6");


/* ======================================================
   Lane Reference Helper
====================================================== */

function getLaneRef(laneNumber){

    switch(Number(laneNumber)){

        case 1:
            return lane1Ref;

        case 2:
            return lane2Ref;

        case 3:
            return lane3Ref;

        case 4:
            return lane4Ref;

        case 5:
            return lane5Ref;

        case 6:
            return lane6Ref;

        default:
            throw new Error("Invalid lane number.");

    }

}

/* ======================================================
   Database Initialize
====================================================== */

/**
 * 初回起動時にデータベースを初期化する
 * ・meet/current
 * ・lane1 ～ lane6
 */
async function initializeDatabase() {

    console.log("initializeDatabase start");

    try {

        console.log("before getDoc");

        const meetSnapshot = await getDoc(meetRef);

        console.log("after getDoc", meetSnapshot);

        if (!meetSnapshot.exists()) {

            await setDoc(meetRef, {

                distance: 50,

                status: "waiting",

                started: false,

                startTime: null,

                createdAt: serverTimestamp(),

                updatedAt: serverTimestamp()

            });

        }
        console.log("before getDocs");

        const laneSnapshots = await getDocs(laneCollectionRef);

        console.log("after getDocs", laneSnapshots);

        console.log("empty =", laneSnapshots.empty);
        console.log("size =", laneSnapshots.size);


        if (laneSnapshots.empty) {

            console.log("lane collection empty");

            console.log("Creating lane documents...");

            const batch = writeBatch(db);

            for (let lane = 1; lane <= 6; lane++) {

                console.log("create lane", lane);

                batch.set(
                    getLaneRef(lane),
                    {

                        lane: lane,

                        name: "",

                        deviceId: "",

                        connected: false,

                        state: "waiting",

                        splits: [],

                        createdAt: serverTimestamp(),

                        updatedAt: serverTimestamp()

                    }
                );

            }
            console.log("before commit");

            await batch.commit();

            console.log("after commit");

        }

    }
    catch (error) {

        console.error(
            "[SwimTimer] Database initialize failed.",
            error
        );

        throw error;

    }

}


/* ======================================================
   Event
====================================================== */

/**
 * 現在の競技情報を取得
 */
async function getEvent() {

    const snapshot = await getDoc(meetRef);

    if (!snapshot.exists()) {

        return null;

    }

    return snapshot.data();

}


/**
 * 競技情報更新
 */
async function updateEvent(data) {

    try {

        await updateDoc(meetRef, {

            ...data,

            updatedAt: serverTimestamp()

        });

    }
    catch (error) {

        console.error(error);

        throw error;

    }

}


/**
 * Event監視
 */
function watchEvent(callback) {

    return onSnapshot(

        meetRef,

        (snapshot) => {

            if (!snapshot.exists()) {

                return;

            }

            callback(snapshot.data());

        },

        (error) => {

            console.error(error);

        }

    );

}

/* ======================================================
   Lane
====================================================== */

/**
 * レーン情報取得
 */
async function getLane(laneNumber) {

    const snapshot = await getDoc(
        getLaneRef(laneNumber)
    );

    if (!snapshot.exists()) {

        return null;

    }

    return snapshot.data();

}


/**
 * レーン情報更新
 */
async function updateLane(
    laneNumber,
    data
) {

    try {

        await updateDoc(

            getLaneRef(laneNumber),

            {

                ...data,

                updatedAt: serverTimestamp()

            }

        );

    }
    catch (error) {

        console.error(error);

        throw error;

    }

}

/**
 * レーンへ参加（Transaction）
 */
async function joinLane(
    laneNumber,
    data
){

    return runTransaction(

        db,

        async(transaction)=>{

            const laneRef =
                getLaneRef(laneNumber);

            const snapshot =
                await transaction.get(
                    laneRef
                );

            if(!snapshot.exists()){

                throw new Error(
                    "Lane not found."
                );

            }

            const lane =
                snapshot.data();

            if(

                lane.connected ||

                lane.deviceId

            ){

                throw new Error(
                    "Lane already used."
                );

            }

            transaction.update(

                laneRef,

                {

                    ...data,

                    updatedAt:
                        serverTimestamp()

                }

            );

            return true;

        }

    );

}

/**
 * レーン監視
 */
function watchLane(
    laneNumber,
    callback
) {

    return onSnapshot(

        getLaneRef(laneNumber),

        (snapshot) => {

            if (!snapshot.exists()) {

                return;

            }

            callback(snapshot.data());

        },

        (error) => {

            console.error(error);

        }

    );

}


/**
 * 全レーン監視
 */
function watchAllLanes(callback) {

    return onSnapshot(

        laneCollectionRef,

        (snapshot) => {

            const lanes = [];

            snapshot.forEach((doc) => {

                lanes.push(doc.data());

            });

            lanes.sort((a, b) => a.lane - b.lane);

            callback(lanes);

        },

        (error) => {

            console.error(error);

        }

    );

}


/* ======================================================
   Lane Reset
====================================================== */

async function resetLanes() {

    try {

        const batch = writeBatch(db);

        for (let lane = 1; lane <= 6; lane++) {

            batch.update(

                getLaneRef(lane),

                {

                    name: "",

                    deviceId: "",

                    connected: false,

                    state: "waiting",

                    splits: [],

                    updatedAt: serverTimestamp()

                }

            );

        }

        await batch.commit();

    }
    catch (error) {

        console.error(error);

        throw error;

    }

}


/* ======================================================
   Utilities
====================================================== */

function getServerTimestamp() {

    return serverTimestamp();

}


/* ======================================================
   Export
====================================================== */

export {

    db,

    meetRef,

    laneCollectionRef,

    getLaneRef,

    initializeDatabase,

    getEvent,

    updateEvent,

    joinLane,

    watchEvent,

    getLane,

    updateLane,

    watchLane,

    watchAllLanes,

    resetLanes,

    getServerTimestamp

};
