/*
==========================================================
 SwimTimer
 join.js
 Part 1
==========================================================
*/

import {

    initializeDatabase,

    joinLane,

    watchAllLanes

} from "./firebase.js";

import {

    getDeviceId,

    saveLocal,

    STORAGE_KEY,

    validateLane,

    validateName,

    RECORDER_STATE

} from "./common.js";

import {

    $,

    showToast,

    showLoading,

    hideLoading,

    disableButton,

    enableButton,

    setConnectionStatus

} from "./ui.js";


/* ======================================================
   DOM
====================================================== */

const nameInput = $("#name");

const laneSelect = $("#lane");

const joinButton = $("#joinButton");

const connectionStatus = $("#connectionStatus");


/* ======================================================
   Initialize
====================================================== */

initialize();


async function initialize(){

    try{

        showLoading("初期化中...");

        await initializeDatabase();

        setConnectionStatus(

            connectionStatus,

            true

        );

        startLaneWatcher();

    }

    catch(error){

        console.error(error);

        setConnectionStatus(

            connectionStatus,

            false

        );

        showToast(

            "Firestoreへ接続できません",

            "danger"

        );

    }

    finally{

        hideLoading();

    }

}


/* ======================================================
   Lane Watch
====================================================== */

function startLaneWatcher(){

    watchAllLanes(

        (lanes)=>{

            updateLaneSelector(

                lanes

            );

        }

    );

}


/* ======================================================
   Lane Select
====================================================== */

function updateLaneSelector(

    lanes

){

    for(

        const option

        of

        laneSelect.options

    ){

        if(

            option.value === ""

        ){

            continue;

        }

        option.disabled = false;

        option.textContent =

            `${option.value}レーン`;

    }

    for(

        const lane

        of

        lanes

    ){

        if(

            lane.connected

        ){

            const option =

                laneSelect.querySelector(

                    `option[value="${lane.lane}"]`

                );

            if(option){

                option.disabled = true;

                option.textContent =

                    `${lane.lane}レーン（使用中）`;

            }

        }

    }

}

/* ======================================================
   Join
====================================================== */

joinButton.addEventListener(

    "click",

    joinRecorder

);


async function joinRecorder(){

    const name =

        nameInput.value.trim();

    const lane =

        Number(

            laneSelect.value

        );

    if(

        !validateName(name)

    ){

        showToast(

            "名前を入力してください",

            "warning"

        );

        return;

    }

    if(

        !validateLane(lane)

    ){

        showToast(

            "レーンを選択してください",

            "warning"

        );

        return;

    }

    disableButton(

        joinButton

    );

    showLoading(

        "参加登録中..."

    );

    try{

        const deviceId =

            getDeviceId();

        await joinLane(

            lane,

            {

                name: name,

                deviceId: deviceId,

                connected: true,

                state: RECORDER_STATE.READY,

                splits: []

            }

        );

        saveLocal(

            STORAGE_KEY.NAME,

            name

        );

        saveLocal(

            STORAGE_KEY.LANE,

            lane

        );

        showToast(

            "参加しました",

            "success"

        );

        setTimeout(

            ()=>{

                window.location.href =

                    "recorder.html";

            },

            500

        );

    }

    catch(error){

        console.error(error);

       if(error.message === "Lane already used."){

    showToast(

        "このレーンは使用中です",

        "warning"

    );

}
else{

    showToast(

        "参加に失敗しました",

        "danger"

    );

}

        enableButton(

            joinButton

        );

    }

    finally{

        hideLoading();

    }

}

