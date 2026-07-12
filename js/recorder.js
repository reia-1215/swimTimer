/*
==========================================================
 SwimTimer
 recorder.js
 Part 1
==========================================================
*/

import {

    watchEvent,

    watchLane,

    updateLane

} from "./firebase.js";

import {

    STORAGE_KEY,

    loadLocal,

    formatTime,

    EVENT_STATUS,

    RECORDER_STATE

} from "./common.js";

import {

    $,

    setText,

    setBadge,

    setConnectionStatus,

    showToast,

    showLoading,

    hideLoading,

    show,

    hide

} from "./ui.js";


/* ======================================================
   DOM
====================================================== */

const connectionStatus =
    $("#connectionStatus");

const nameText =
    $("#nameText");

const laneText =
    $("#laneText");

const distanceText =
    $("#distanceText");

const timerDisplay =
    $("#timerDisplay");

const stateBadge =
    $("#stateBadge");

const lapButton =
    $("#lapButton");

const stopButton =
    $("#stopButton");


/* ======================================================
   Local Data
====================================================== */

const recorderName =
    loadLocal(
        STORAGE_KEY.NAME
    );

const recorderLane =
    loadLocal(
        STORAGE_KEY.LANE
    );


/* ======================================================
   Runtime
====================================================== */

let eventData = null;

let laneData = null;

/* タイマー状態 */
let timerRunning = false;

/* requestAnimationFrame ID */
let animationId = null;

/* performance.now() の基準 */
let performanceBase = 0;

/* Firestoreから受け取った開始時刻(ms) */
let serverStartTime = 0;

/* 開始時の時刻差 */
let startOffset = 0;

/* 同じレースを二重開始しないため */
let currentRaceId = -1;

/* ボタン連打防止 */
let actionLocked = false;

/* ======================================================
   Initialize
====================================================== */

initialize();


async function initialize(){

    if(

        recorderName === null ||

        recorderLane === null

    ){

        window.location.href =
            "join.html";

        return;

    }

    setText(

        nameText,

        recorderName

    );

    setText(

        laneText,

        `${recorderLane}レーン`

    );

    showLoading(

        "接続中..."

    );

    startWatchers();

    registerUnloadHandler();

}


/* ======================================================
   Firestore Watch
====================================================== */

function startWatchers(){

    watchEvent(

        onEventChanged

    );

    watchLane(

        recorderLane,

        onLaneChanged

    );

}

/* ======================================================
   Firestore Callback
====================================================== */

function onEventChanged(data){

    eventData = data;

    setText(

        distanceText,

        `${data.distance}m`

    );

    switch(data.status){

        case EVENT_STATUS.WAITING:

            stopStopwatch();

            setBadge(

                stateBadge,

                "START待機",

                "warning"

            );

            hide(lapButton);

            hide(stopButton);

            break;

        case EVENT_STATUS.RUNNING:

    // すでにこのレーンの記録が終わっていたら
    // タイマーを再開しない
    if(
        laneData &&
        laneData.state === RECORDER_STATE.FINISHED
    ){
        break;
    }

    if(!timerRunning){
        startStopwatch();
    }

    updateButtonState();

    break;

        case EVENT_STATUS.FINISHED:

            stopStopwatch();

            setBadge(

                stateBadge,

                "競技終了",

                "success"

            );

            hide(lapButton);

            hide(stopButton);

            break;

    }

}


function onLaneChanged(data){

    console.log("Lane changed:", data);

    laneData = data;

    hideLoading();

    setConnectionStatus(
        connectionStatus,
        data.connected
    );

    updateButtonState();  


}


/* ======================================================
   Stopwatch
====================================================== */

function startStopwatch(){

    if(timerRunning){
    return;
}

    if(
        !eventData.startTime
    ){
        return;
    }

    timerRunning = true;

    serverStartTime =

    eventData.startTime.toMillis();

    performanceBase =

    performance.now();

    startOffset =
    Date.now()
    -
    serverStartTime;

    if(animationId){
        cancelAnimationFrame(animationId);
    }

    if(animationId){
    cancelAnimationFrame(animationId);
}

timerLoop();

}


function stopStopwatch(){

    timerRunning = false;

    cancelAnimationFrame(
        animationId
    );

}



/* ======================================================
   Timer
====================================================== */

function timerLoop(){

    if(!timerRunning){
        return;
    }

    // START時からの経過時間(ms)
    const elapsedMs =
        startOffset +
        (
            performance.now()
            -
            performanceBase
        );

    // 秒へ変換
    const elapsed =
        elapsedMs / 1000;

    setText(
        timerDisplay,
        formatTime(elapsed)
    );

    animationId =
        requestAnimationFrame(
            timerLoop
        );

}


/* ======================================================
   Button
====================================================== */

lapButton.addEventListener(

    "click",

    onLap

);

stopButton.addEventListener(

    "click",

    onStop

);


/* ======================================================
   Button Display
====================================================== */

function updateButtonState(){

    if(!eventData || !laneData){
        return;
    }

    // 競技開始前はボタンを全部隠す
    if(eventData.status !== EVENT_STATUS.RUNNING){
        hide(lapButton);
        hide(stopButton);
        return;
    }

    const count = Array.isArray(laneData.splits)
        ? laneData.splits.length
        : 0;

    switch(Number(eventData.distance)){

        case 50:
            hide(lapButton);
            show(stopButton);
            break;

        case 100:
            if(count === 0){
                show(lapButton);
                hide(stopButton);
            }else{
                hide(lapButton);
                show(stopButton);
            }
            break;

        case 200:
            if(count < 3){
                show(lapButton);
                hide(stopButton);
            }else{
                hide(lapButton);
                show(stopButton);
            }
            break;
    }
}


/* ======================================================
   LAP
====================================================== */

async function onLap(){
if(actionLocked){

    return;

}

actionLocked = true;
    if(

        eventData.status !== EVENT_STATUS.RUNNING

    ){

        actionLocked = false;

        return;

    }

   const elapsed = Number(
    (
        (
            startOffset
            +
            (
                performance.now()
                -
                performanceBase
            )
        )
        /1000
    ).toFixed(2)
);

    const splits =

        [

            ...laneData.splits,

            elapsed

        ];

    laneData.splits =

        splits;

    await updateLane(

        recorderLane,

        {

            splits

        }

    );
    actionLocked = false;

    updateButtonState();

    showToast(

        "LAP",

        "info",

        800

    );

}


/* ======================================================
   STOP
====================================================== */

async function onStop(){
    if(actionLocked){

    return;

}

actionLocked = true;

    if(

        eventData.status !== EVENT_STATUS.RUNNING

    ){

        return;

    }


   const elapsed =
Number(
    (
        (
            startOffset
            +
            (
                performance.now()
                -
                performanceBase
            )
        )
        /1000
    ).toFixed(2)
);

    const splits =

        [

            ...laneData.splits,

            elapsed

        ];

    await updateLane(

        recorderLane,

        {

            splits,

            state: RECORDER_STATE.FINISHED

        }

    );

    laneData.state = RECORDER_STATE.FINISHED;

    timerRunning = false;

if(animationId){
    cancelAnimationFrame(animationId);
}
    actionLocked = false;

    hide(

        lapButton

    );

    hide(

        stopButton

    );

    setBadge(

        stateBadge,

        "記録完了",

        "success"

    );

    showToast(

        "記録しました",

        "success"

    );

}

/* ======================================================
   Disconnect
====================================================== */

function registerUnloadHandler(){

    window.addEventListener(

        "beforeunload",

        () => {

            navigator.sendBeacon(

                "/"

            );

            updateLane(

                recorderLane,

                {

                    connected: false

                }

            );

        }

    );

}