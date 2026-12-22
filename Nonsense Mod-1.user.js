 // ==UserScript==
 // @name         Nonsense Mod
 // @namespace    insane.Mods
 // @version      1.0
 // @description  Safely adds nonsense to any website.
// @match        http://*/*
// @match        https://*/*
 // @run-at       document-idle
 // @grant        none
 // ==/UserScript==

(function () {
    'use strict';

    if (window.duolingoNonsenseLoaded) return;
    window.duolingoNonsenseLoaded = true;

    let enabled = true;
    let observer = null;

    const originalText = new Map();

    const nonsense = [
        "THE POTATO HAS AWAKENED",
        "WHY IS THE CHICKEN IN THE LIBRARY?",
        "YOUR GRANDMOTHER IS A SPACESHIP",
        "THE BANANA OWNS THREE HORSES",
        "NEVER TRUST A FLYING SPOON",
        "THE KINGDOM OF WIGGLY WORMS",
        "MY TOASTER IS LEARNING FRENCH",
        "THE COW HAS STOLEN THE MOON",
        "SEVENTEEN INVISIBLE ELEPHANTS",
        "THE DUCK HAS DECLARED WAR",
        "PLEASE FEED THE ANGRY POTATO",
        "A FISH JUST BOUGHT A CASTLE",
        "THE MYSTERIOUS SOCK RETURNS",
        "YOUR LEFT SHOE IS A DETECTIVE",
        "THE SPAGHETTI KNOWS TOO MUCH"
    ];

    function randomText() {
        return nonsense[
            Math.floor(Math.random() * nonsense.length)
        ];
    }

    function isProtected(element) {
        return element.closest(
            'script, style, textarea, input, button, select, ' +
            '[contenteditable="true"], [role="button"], ' +
            '[role="textbox"], #nonsense-toggle'
        );
    }

    function changeText(node) {
        if (!enabled || !node || !node.nodeValue.trim()) return;

        if (originalText.has(node)) return;

        if (!node.parentElement || isProtected(node.parentElement)) {
            return;
        }

        originalText.set(node, node.nodeValue);
        node.nodeValue = randomText();
    }

    function processElement(element) {
        if (!enabled || !element) return;

        const walker = document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT
        );

        let node;
        let count = 0;

        while ((node = walker.nextNode())) {
            if (count >= 100) break;

            changeText(node);
            count++;
        }
    }

    function restoreText() {
        if (observer) observer.disconnect();

        for (const [node, text] of originalText) {
            if (node.parentNode) {
                node.nodeValue = text;
            }
        }

        originalText.clear();
    }

    const toggle = document.createElement('button');

    toggle.id = 'nonsense-toggle';
    toggle.textContent = 'NONSENSE: ON';

    Object.assign(toggle.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: '999999',
        padding: '14px 20px',
        background: '#e74c3c',
        color: 'white',
        border: '3px solid white',
        borderRadius: '12px',
        fontSize: '15px',
        fontWeight: 'bold',
        cursor: 'pointer'
    });

    toggle.addEventListener('click', function () {
        enabled = !enabled;

        if (enabled) {
            toggle.textContent = 'NONSENSE: ON';
            toggle.style.background = '#e74c3c';

            processElement(document.body);
            startObserver();
        } else {
            toggle.textContent = 'NONSENSE: OFF';
            toggle.style.background = '#27ae60';

            restoreText();
        }
    });

    function startObserver() {
        if (observer) observer.disconnect();

        observer = new MutationObserver(function (mutations) {
            if (!enabled) return;

            for (const mutation of mutations) {
                for (const added of mutation.addedNodes) {
                    if (added.nodeType === Node.ELEMENT_NODE) {
                        processElement(added);
                    } else if (added.nodeType === Node.TEXT_NODE) {
                        changeText(added);
                    }
                }
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    document.body.appendChild(toggle);

    processElement(document.body);
    startObserver();

})();

