/*
==========================================================
 SwimTimer
 ui.js
 Part 1
 UI Utility
==========================================================
*/


/* ======================================================
   Toast
====================================================== */

const toastContainer = document.createElement("div");

toastContainer.className = "toast-container";

document.body.appendChild(toastContainer);


/**
 * Toast表示
 */
export function showToast(

    message,

    type = "info",

    duration = 3000

){

    const toast = document.createElement("div");

    toast.className =

        `toast toast-${type}`;

    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {

        toast.style.opacity = "0";

        toast.style.transition = "0.2s";

        setTimeout(() => {

            toast.remove();

        },200);

    },duration);

}


/* ======================================================
   Loading
====================================================== */

let loadingElement = null;


/**
 * Loading表示
 */
export function showLoading(

    message = "読み込み中..."

){

    if(loadingElement){

        return;

    }

    loadingElement = document.createElement("div");

    loadingElement.className = "loading-overlay";

    loadingElement.innerHTML = `

        <div class="loading-spinner"></div>

        <div class="loading-text">

            ${message}

        </div>

    `;

    document.body.appendChild(

        loadingElement

    );

}


/**
 * Loading非表示
 */
export function hideLoading(){

    if(!loadingElement){

        return;

    }

    loadingElement.remove();

    loadingElement = null;

}


/* ======================================================
   Button
====================================================== */

/**
 * ボタン有効
 */
export function enableButton(button){

    if(!button){

        return;

    }

    button.disabled = false;

}


/**
 * ボタン無効
 */
export function disableButton(button){

    if(!button){

        return;

    }

    button.disabled = true;

}

/* ======================================================
   Connection Status
====================================================== */

/**
 * 接続状態表示
 */
export function setConnectionStatus(

    element,

    connected

){

    if(!element){

        return;

    }

    element.classList.remove(

        "connected",

        "disconnected"

    );

    if(connected){

        element.classList.add(

            "connected"

        );

        element.querySelector(

            ".connection-text"

        ).textContent = "接続中";

    }

    else{

        element.classList.add(

            "disconnected"

        );

        element.querySelector(

            ".connection-text"

        ).textContent = "切断";

    }

}


/* ======================================================
   Badge
====================================================== */

export function setBadge(

    element,

    text,

    type

){

    if(!element){

        return;

    }

    element.className =

        `badge badge-${type}`;

    element.textContent = text;

}


/* ======================================================
   Timer
====================================================== */

/**
 * タイマー表示
 */
export function updateTimer(

    element,

    text

){

    if(!element){

        return;

    }

    element.textContent = text;

}


/* ======================================================
   Modal
====================================================== */

let modalElement = null;


/**
 * モーダル表示
 */
export function showModal(

    title,

    message

){

    if(modalElement){

        return;

    }

    modalElement = document.createElement("div");

    modalElement.className = "modal";

    modalElement.innerHTML = `

        <div class="modal-card">

            <div class="modal-title">

                ${title}

            </div>

            <div class="modal-content">

                ${message}

            </div>

            <div class="modal-actions">

                <button
                    id="modalOk"
                    class="btn btn-primary">

                    OK

                </button>

            </div>

        </div>

    `;

    document.body.appendChild(

        modalElement

    );

    document
        .getElementById("modalOk")
        .onclick = hideModal;

}


/**
 * モーダル非表示
 */
export function hideModal(){

    if(!modalElement){

        return;

    }

    modalElement.remove();

    modalElement = null;

}


/* ======================================================
   Confirm
====================================================== */

/**
 * 確認ダイアログ
 */
export function confirmDialog(

    message

){

    return window.confirm(

        message

    );

}


/* ======================================================
   DOM Utility
====================================================== */

export function $(selector){

    return document.querySelector(

        selector

    );

}


export function $all(selector){

    return [

        ...document.querySelectorAll(

            selector

        )

    ];

}


/* ======================================================
   Text
====================================================== */

export function setText(

    element,

    value

){

    if(!element){

        return;

    }

    element.textContent = value;

}


/* ======================================================
   Visibility
====================================================== */

export function show(element){

    if(!element){

        return;

    }

    element.classList.remove(

        "hidden"

    );

}


export function hide(element){

    if(!element){

        return;

    }

    element.classList.add(

        "hidden"

    );

}
