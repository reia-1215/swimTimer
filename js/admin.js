/*
==========================================================
 SwimTimer
 admin.js
 Part 1
==========================================================
*/

import {

    initializeDatabase,

    watchEvent,

    watchAllLanes,

    updateEvent,

    resetLanes,

    getServerTimestamp

} from "./firebase.js";

import {

    EVENT_STATUS,

    formatTime

} from "./common.js";

import {

    $,

    showLoading,

    hideLoading,

    showToast,

    confirmDialog,

    setConnectionStatus

} from "./ui.js";


/* ======================================================
   DOM
====================================================== */

const connectionStatus =
    $("#connectionStatus");

const laneContainer =
    $("#laneContainer");

const startButton =
    $("#startButton");

const resetButton =
    $("#resetButton");

const button50 =
    $("#distance50");

const button100 =
    $("#distance100");

const button200 =
    $("#distance200");


/* ======================================================
   Runtime
====================================================== */

let eventData = null;

let laneList = [];

let timerAnimationId = null;

let startLocked = false;

const starterAudio =
    new Audio(
        "assets/audio/take-your-marks.mp3"
    );

starterAudio.preload = "auto";

/* ======================================================
   Initialize
====================================================== */

initialize();

async function initialize(){

    try{

        showLoading("管理画面を初期化しています...");

        await initializeDatabase();

        setConnectionStatus(

            connectionStatus,

            true

        );

        watchEvent(

            onEventChanged

        );

        watchAllLanes(

            onLaneChanged

        );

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
   Firestore Callback
====================================================== */

function onEventChanged(data){

    eventData = data;

    updateDistanceButtons();

    updateRunningTimer();


}


function onLaneChanged(lanes){

    laneList = lanes;

    renderLaneCards();

}


/* ======================================================
   Distance Button
====================================================== */

function updateDistanceButtons(){

    button50.classList.remove("active");
    button100.classList.remove("active");
    button200.classList.remove("active");

    switch(Number(eventData.distance)){

        case 50:

            button50.classList.add("active");

            break;

        case 100:

            button100.classList.add("active");

            break;

        case 200:

            button200.classList.add("active");

            break;

    }

}


/* ======================================================
   Lane Card
====================================================== */

function renderLaneCards(){

    laneContainer.innerHTML = "";

    for(const lane of laneList){

        laneContainer.appendChild(

            createLaneCard(lane)

        );

    }

}


/* ======================================================
   Card Create
====================================================== */

function createLaneCard(lane){

    const card = document.createElement("div");

    card.className = "lane-card";

    let currentTime = "--.--";

if(

    eventData.status === EVENT_STATUS.RUNNING &&

    eventData.startTime

){

    currentTime = formatTime(

        (

            Date.now()

            -

            eventData.startTime.toMillis()

        ) / 1000

    );

}

    let splitHtml = "";

    switch(Number(eventData.distance)){

        case 50:

            splitHtml += `

                <div class="split-row">

                    <span class="split-label">

                        GOAL

                    </span>

                    <span class="split-value">

                        ${getSplit(lane,0)}

                    </span>

                </div>

            `;

            break;

        case 100:

            splitHtml += `

                <div class="split-row">

                    <span class="split-label">

                        50m

                    </span>

                    <span class="split-value">

                        ${getSplit(lane,0)}

                    </span>

                </div>

                <div class="split-row">

                    <span class="split-label">

                        GOAL

                    </span>

                    <span class="split-value">

                        ${getSplit(lane,1)}

                    </span>

                </div>

            `;

            break;

        case 200:

            splitHtml += `

                <div class="split-row">

                    <span class="split-label">

                        50m

                    </span>

                    <span class="split-value">

                        ${getSplit(lane,0)}

                    </span>

                </div>

                <div class="split-row">

                    <span class="split-label">

                        100m

                    </span>

                    <span class="split-value">

                        ${getSplit(lane,1)}

                    </span>

                </div>

                <div class="split-row">

                    <span class="split-label">

                        150m

                    </span>

                    <span class="split-value">

                        ${getSplit(lane,2)}

                    </span>

                </div>

                <div class="split-row">

                    <span class="split-label">

                        GOAL

                    </span>

                    <span class="split-value">

                        ${getSplit(lane,3)}

                    </span>

                </div>

            `;

            break;

    }

    card.innerHTML = `

        <div class="lane-header">

            <div class="lane-title">

                Lane ${lane.lane}

            </div>

            <div class="badge badge-primary">

                ${lane.state}

            </div>

        </div>

        <div class="lane-name">

            ${lane.name || "-----"}

        </div>

        <div class="lane-current">

    現在：
    ${currentTime}

</div>

        <div class="lane-splits">

            ${splitHtml}

        </div>

    `;

    return card;

}


/* ======================================================
   Split
====================================================== */

function getSplit(

    lane,

    index

){

    if(

        !lane.splits ||

        lane.splits.length <= index

    ){

        return "--.--";

    }

    return formatTime(

        lane.splits[index]

    );

}

/* ======================================================
   Distance Select
====================================================== */

button50.addEventListener(
    "click",
    () => changeDistance(50)
);

button100.addEventListener(
    "click",
    () => changeDistance(100)
);

button200.addEventListener(
    "click",
    () => changeDistance(200)
);

async function changeDistance(distance){

    if(!eventData){
        return;
    }

    if(eventData.status === EVENT_STATUS.RUNNING){

        showToast(
            "計測中は変更できません",
            "warning"
        );

        return;
    }

    try{

        await updateEvent({

            distance

        });

        showToast(
            `${distance}mへ変更しました`,
            "success"
        );

    }

    catch(error){

        console.error(error);

        showToast(
            "変更に失敗しました",
            "danger"
        );

    }

}


/* ======================================================
   START
====================================================== */

startButton.addEventListener(

    "click",

    startSequence

);

async function startSequence(){

    if(startLocked){
        return;
    }

    startLocked = true;

    startButton.disabled = true;

    try{

        starterAudio.currentTime = 0;

        await starterAudio.play();

        starterAudio.onended = async ()=>{

    startLocked = false;

    await startRace();

    startButton.disabled = false;

};

}

    
    catch(error){

        console.error(error);

        startLocked = false;

        startButton.disabled = false;

    }

}

async function startRace(){

    if(startLocked){

        return;

    }

    startLocked = true;

    if(!eventData){

        startLocked = false;

        return;

    }

    if(eventData.status === EVENT_STATUS.RUNNING){

         startLocked = false;

        return;

    }

    if(

        !confirmDialog(

            "計測を開始しますか？"

        )

    ){

        startLocked = false;

        return;

    }

    startButton.disabled = true;

    try{

        await updateEvent({

            status: EVENT_STATUS.RUNNING,

            started: true,

            startTime: getServerTimestamp()

        });

        showToast(

            "STARTしました",

            "success"

        );

    }

    catch(error){

        console.error(error);

        showToast(

            "STARTに失敗しました",

            "danger"

        );

    }

    finally{
         startLocked = false;

        startButton.disabled = false;

    }

}


/* ======================================================
   RESET
====================================================== */

resetButton.addEventListener(

    "click",

    resetRace

);

async function resetRace(){

    if(

        !confirmDialog(

            "大会データをリセットしますか？"

        )

    ){

        return;

    }

    resetButton.disabled = true;

    try{

        await updateEvent({

            status: EVENT_STATUS.WAITING,

            started: false,

            startTime:null

        });

        await resetLanes();

        showToast(

            "リセットしました",

            "success"

        );

    }

    catch(error){

        console.error(error);

        showToast(

            "リセットに失敗しました",

            "danger"

        );

    }

    finally{

        resetButton.disabled = false;

    }

}

/* ======================================================
   Running Timer
====================================================== */

function updateRunningTimer(){

    cancelAnimationFrame(

        timerAnimationId

    );

    if(

        !eventData ||

        eventData.status !== EVENT_STATUS.RUNNING ||

        !eventData.startTime

    ){

        renderLaneCards();

        return;

    }

    timerLoop();

}


function timerLoop(){

    renderLaneCards();

    timerAnimationId =

        requestAnimationFrame(

            timerLoop

        );

}