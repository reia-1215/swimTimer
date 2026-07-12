/*
==========================================================
 SwimTimer
 common.js
 Part 1
 共通定数・時間処理
==========================================================
*/


/* ======================================================
   Distance Settings
====================================================== */

export const DISTANCE = {

    50: {

        laps: 0,

        label: "50m"

    },

    100: {

        laps: 1,

        label: "100m"

    },

    200: {

        laps: 3,

        label: "200m"

    }

};


/* ======================================================
   Lane Count
====================================================== */

export const MAX_LANES = 6;


/* ======================================================
   LocalStorage Keys
====================================================== */

export const STORAGE_KEY = {

    DEVICE_ID: "swimtimer_device_id",

    LANE: "swimtimer_lane",

    NAME: "swimtimer_name"

};


/* ======================================================
   Create Device ID
====================================================== */

export function generateDeviceId() {

    if (window.crypto && crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return "device-" +
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).substring(2, 10);

}


/* ======================================================
   Get Device ID
====================================================== */

export function getDeviceId() {

    let id = localStorage.getItem(
        STORAGE_KEY.DEVICE_ID
    );

    if (!id) {

        id = generateDeviceId();

        localStorage.setItem(
            STORAGE_KEY.DEVICE_ID,
            id
        );

    }

    return id;

}


/* ======================================================
   LocalStorage
====================================================== */

export function saveLocal(key, value) {

    localStorage.setItem(
        key,
        JSON.stringify(value)
    );

}


export function loadLocal(key) {

    const value = localStorage.getItem(key);

    if (value === null) {

        return null;

    }

    return JSON.parse(value);

}


export function removeLocal(key) {

    localStorage.removeItem(key);

}


/* ======================================================
   Time
====================================================== */

/**
 * performance.now() の差を秒へ変換
 */

export function millisecondsToSeconds(ms) {

    return Number(
        (ms / 1000).toFixed(2)
    );

}


/**
 * 秒表示
 *
 * 例
 * 25.32
 * 1:03.41
 */

export function formatTime(seconds) {

    if (
        seconds === null ||
        seconds === undefined
    ) {

        return "--.--";

    }

    if (seconds < 60) {

        return seconds.toFixed(2);

    }

    const minute = Math.floor(
        seconds / 60
    );

    const remain = (
        seconds % 60
    ).toFixed(2);

    return `${minute}:${remain.padStart(5,"0")}`;

}

/* ======================================================
   Split Calculation
====================================================== */

/**
 * 累積タイムから区間ラップを計算
 *
 * 入力
 * [25.31, 52.04, 78.55]
 *
 * 出力
 * [25.31, 26.73, 26.51]
 */
export function calculateSplitTimes(splits) {

    if (!Array.isArray(splits)) {

        return [];

    }

    if (splits.length === 0) {

        return [];

    }

    const result = [];

    for (let i = 0; i < splits.length; i++) {

        if (i === 0) {

            result.push(splits[0]);

            continue;

        }

        result.push(

            Number(

                (splits[i] - splits[i - 1]).toFixed(2)

            )

        );

    }

    return result;

}


/* ======================================================
   Finish Time
====================================================== */

/**
 * 最終タイム取得
 */
export function getFinishTime(splits) {

    if (!Array.isArray(splits)) {

        return null;

    }

    if (splits.length === 0) {

        return null;

    }

    return splits[splits.length - 1];

}


/* ======================================================
   Lap Count
====================================================== */

/**
 * 種目ごとの必要LAP回数
 */
export function getRequiredLapCount(distance) {

    const event = DISTANCE[distance];

    if (!event) {

        return 0;

    }

    return event.laps;

}


/**
 * 現在押したLAP数
 */
export function getCurrentLapCount(splits) {

    if (!Array.isArray(splits)) {

        return 0;

    }

    return splits.length;

}


/**
 * 次のボタン判定
 *
 * return
 * "lap"
 * "stop"
 */
export function getNextAction(
    distance,
    splits
) {

    const required = getRequiredLapCount(distance);

    const current = getCurrentLapCount(splits);

    if (current < required) {

        return "lap";

    }

    return "stop";

}


/* ======================================================
   Validation
====================================================== */

/**
 * 名前チェック
 */
export function validateName(name) {

    if (typeof name !== "string") {

        return false;

    }

    const value = name.trim();

    if (value.length === 0) {

        return false;

    }

    if (value.length > 20) {

        return false;

    }

    return true;

}


/**
 * レーンチェック
 */
export function validateLane(lane) {

    const number = Number(lane);

    return (

        Number.isInteger(number)

        &&

        number >= 1

        &&

        number <= MAX_LANES

    );

}

/* ======================================================
   Event Status
====================================================== */

export const EVENT_STATUS = {

    WAITING: "waiting",

    RUNNING: "running",

    FINISHED: "finished"

};


/* ======================================================
   Recorder State
====================================================== */

export const RECORDER_STATE = {

    WAITING: "waiting",

    READY: "ready",

    RUNNING: "running",

    FINISHED: "finished",

    DISCONNECTED: "disconnected"

};


/* ======================================================
   Connection
====================================================== */

/**
 * 接続状態判定
 */
export function isConnected(laneData) {

    if (!laneData) {

        return false;

    }

    return laneData.connected === true;

}


/* ======================================================
   Recorder State
====================================================== */

/**
 * 記録者が計測中か
 */
export function isRunning(laneData) {

    if (!laneData) {

        return false;

    }

    return laneData.state === RECORDER_STATE.RUNNING;

}


/**
 * 記録終了判定
 */
export function isFinished(laneData) {

    if (!laneData) {

        return false;

    }

    return laneData.state === RECORDER_STATE.FINISHED;

}


/**
 * 待機判定
 */
export function isWaiting(laneData) {

    if (!laneData) {

        return false;

    }

    return laneData.state === RECORDER_STATE.WAITING;

}


/* ======================================================
   Array Utility
====================================================== */

/**
 * 配列コピー
 */
export function cloneArray(array) {

    if (!Array.isArray(array)) {

        return [];

    }

    return [...array];

}


/**
 * 数値配列か判定
 */
export function isNumberArray(array) {

    if (!Array.isArray(array)) {

        return false;

    }

    return array.every(value =>

        typeof value === "number"

        &&

        !Number.isNaN(value)

    );

}


/* ======================================================
   String Utility
====================================================== */

/**
 * 前後空白除去
 */
export function trim(value) {

    if (typeof value !== "string") {

        return "";

    }

    return value.trim();

}


/**
 * 空文字判定
 */
export function isEmpty(value) {

    return trim(value).length === 0;

}


/* ======================================================
   Time Utility
====================================================== */

/**
 * 秒を小数第2位まで丸める
 */
export function roundTime(seconds) {

    return Number(

        seconds.toFixed(2)

    );

}


/* ======================================================
   Random Utility
====================================================== */

/**
 * 一時ID生成
 */
export function randomId(length = 8) {

    const chars =

        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    let result = "";

    for (let i = 0; i < length; i++) {

        result += chars.charAt(

            Math.floor(

                Math.random() * chars.length

            )

        );

    }

    return result;

}


/* ======================================================
   Version
====================================================== */

export const APP_VERSION = "1.0.0";
