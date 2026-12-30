import {
    closeNativeContextMenu,
    createContextMenuOrderController,
    getContextMenuItemElements
} from './context-menu-order.js';
import {
    matchesControlLabelValue,
    normalizeDynamicControlLabel
} from './control-label-match.js';
import { createReactionLimitController } from './reaction-limit.js';
import { createFakeForwardEditor } from './fake-forward-editor.js';
import { createMessagePacketEditor } from './message-packet-editor.js';
import {
    bindNativeChatToolbarAction,
    createNativeChatToolbarEntry,
    findNativeChatToolbar
} from './chat-toolbar-entry.js';
import { createRecallFilterEditor } from './recall-filter-editor.js';
import { createAutoReactionEditor } from './auto-reaction-editor.js';
import {
    createLocalStickerController,
    findProseMirrorEditor
} from './local-sticker-panel.js';
import { createLocalStickerManager } from './local-sticker-manager.js';
import {
    createMessageImageController,
    getMessageImageSenderMetadata
} from './message-to-image.js';
import { createMessageImageManager } from './message-image-manager.js';
import { createOnlineSourceManager } from './online-source-manager.js';
import {
    installCkeditorReplyAtGuard,
    installReplyAtInsertGuard
} from './reply-at-control.js';
import './qr-result-dialog.js';
import './toolbox-scrollbars.js';

let initializeToolboxSettings = async () => {};
let handleToolboxVueComponentMount = () => {};

(async () => {
    const PANEL_ID = 'qqnt-toolbox-panel';
    const SETTINGS_ID = 'qqnt-toolbox-settings';
    const STYLE_ID = 'qqnt-toolbox-style';
    const SETTINGS_STYLE_ID = 'qqnt-toolbox-settings-style';
    const MESSAGE_MEDIA_SELECTOR = [
        '.pic-element',
        '.mix-message__container--pic',
        '.video-element',
        '.msg-preview--video',
        '[class*="video-message"]',
        '.file-element',
        '[class*="file-message"]'
    ].join(',');
    const EMOJI_DOM_ROOT_SELECTOR = [
        '.market-face-element',
        '.market-face',
        '.emoji-element',
        '.sticker-element',
        '.face-element',
        '[class*="market-face" i]',
        '[class*="emoji" i]',
        '[class*="sticker" i]',
        '[class*="expression" i]'
    ].join(',');
    const EMOJI_DOM_EXCLUDED_SELECTOR = [
        '.avatar',
        '[class*="avatar" i]',
        '.reply-message__inner',
        '[class*="reply-message" i]',
        '[class*="reaction" i]',
        '[class*="emoji-like" i]',
        '.q-context-menu'
    ].join(',');
    const VIDEO_FILE_EXTENSIONS = new Set([
        '3g2', '3gp', 'asf', 'avi', 'flv', 'm2ts', 'm4v', 'mkv', 'mov', 'mp4', 'mpeg', 'mpg',
        'mts', 'ogv', 'ts', 'vob', 'webm', 'wmv'
    ]);
    const IMAGE_FILE_EXTENSIONS = new Set([
        'apng', 'bmp', 'gif', 'jfif', 'jpeg', 'jpg', 'png', 'webp'
    ]);
    const POKE_FALLBACK_MENU_ID = 'qqnt-toolbox-poke-fallback-menu';
    const REPEAT_FALLBACK_MENU_ID = 'qqnt-toolbox-repeat-fallback-menu';
    const QR_VIEWER_BUTTON_ID = 'qqnt-toolbox-qr-viewer-button';
    const WINDOW_SHAKE_ENTRY_CLASS = 'qqnt-toolbox-window-shake-entry';
    const POKE_RECALL_NOTICE = '若对方QQ版本过低，可能无法撤回。';
    const STORAGE_KEY = 'qqnt-toolbox-panel-state';
    const ACTIVE_REPEAT_PEER_KEY_PREFIX = 'qqnt-toolbox-active-repeat-peer';
    const MSG_TYPE_GRAY_TIPS = 5;
    const SEND_STATUS_SUCCESS_NO_SEQ = 3;
    const TOOLBOX_MENU_TYPE_REPEAT = 990101;
    const TOOLBOX_MENU_TYPE_QR_SCAN = 990102;
    const TOOLBOX_MENU_TYPE_MESSAGE_TO_IMAGE = 990103;
    const TOOLBOX_MENU_TYPE_MESSAGE_PULL = 990104;
    const DEFAULT_MESSAGE_IMAGE_FILE_NAME_PATTERN =
        '{source}-{yyyy}{MM}{dd}-{HH}{mm}{ss}';
    const RECALL_MARKER_STYLE_VALUES = new Set(['badge', 'outline']);
    const RECALL_FILTER_MODE_VALUES = new Set(['all', 'blacklist', 'whitelist']);
    const MAX_AUTO_REACTION_EMOJIS = 64;
    const TEMP_POKE_CHAT_TYPES = new Set([99, 100, 101, 102, 103, 111, 117, 119]);
    const PROFILE_CARD_HOVER_TRIGGER_SELECTOR = [
        '[class*="avatar"]',
        '.chat-header .panel-header__title',
        '.message-container__name',
        '.message-container__sender-name',
        '[class*="member"][class*="item"]',
        '[class*="member-item"] [class*="name"]',
        '[class*="member-list"] [role="listitem"]',
        '[class*="member-list"] [class*="viewport-list__inner"] > *',
        '[class*="member-list"] [class*="name"]',
        '[class*="group-member"] [class*="viewport-list__inner"] > *',
        '.recent-contact-item .main-info'
    ].join(',');
    const CHAT_TOOLBAR_HOVER_TRIGGER_IDS = new Set([
        'id-func-bar-expression',
        'id-func-bar-screenshot',
        'id-func-bar-folder'
    ]);
    const DEFAULT_PANEL_STATE = {
        x: null,
        y: null,
        visible: false,
        hasUserPosition: false,
        groups: {
            interface: false,
            messages: false,
            localStickers: false,
            preventRecall: false,
            receivedFiles: false,
            entertainment: false,
            network: false,
            updater: false,
            floatingPanel: false,
            simplifySidebar: false,
            simplifyTop: false,
            simplifyChat: false,
            debug: false
        }
    };
    const DEFAULT_CONFIG = {
        fileRetryFixer: {
            enabled: false,
            image: false,
            video: false,
            audio: false,
            otherFiles: false,
            deleteFailedMessage: false,
            archivePassword: ''
        },
        repeatMessage: {
            enabled: false,
            doubleClick: false,
            showInContextMenu: false
        },
        fakeForward: {
            enabled: false
        },
        localStickers: {
            enabled: false,
            path: '',
            entryMode: 'contextmenu',
            iconOnLeft: false,
            stickersPerRow: 6,
            panelWidth: 350,
            panelHeight: 420,
            sendAsImage: false,
            directSendMode: 'alt',
            recentEnabled: true,
            recentRows: 2,
            telegramBotToken: '',
            ffmpegPath: '',
            tgsToGifPath: ''
        },
        voiceMessage: {
            enabled: false,
            keepPlayingAcrossChats: false,
            saveInContextMenu: false,
            forwardInContextMenu: false,
            fakeDurationEnabled: false,
            fakeDurationSeconds: 1
        },
        messageTweaks: {
            sendArkMessage: false,
            promptNoSeq: false,
            messageToImage: false,
            messageToImageIncludeBackground: false,
            messageToImageIncludeBackgroundWhitespace: false,
            messageToImageDirectory: '',
            messageToImageFileNamePattern: DEFAULT_MESSAGE_IMAGE_FILE_NAME_PATTERN,
            messageToImageAutoCopy: false,
            messageToImageOnlyMessage: true,
            customImageSummaryEnabled: false,
            customImageSummary: '',
            removeReactionLimit: false,
            keepReactionPanelOpen: false,
            removeReplyAt: false
        },
        entertainment: {
            autoPokeBack: false,
            autoPokeBackLimit: 1,
            autoPokeBackTriggers: {
                poked: true,
                mentionSelf: false,
                replySelf: false,
                excludeAtAll: true
            },
            doubleClickAvatarPoke: false,
            rightClickAvatarPoke: false,
            sendWindowShake: false,
            autoReaction: {
                enabled: false,
                emojiIds: [],
                mentionSelf: true,
                replySelf: true,
                excludeAtAll: true,
                selfMessages: false
            }
        },
        floatingPanel: {
            enabled: true,
            shortcut: 'ControlRight'
        },
        updater: {
            checkOnStartup: false
        },
        network: {
            proxyUrl: '',
            githubMirror: '',
            githubToken: ''
        },
        preventRecall: {
            enabled: false,
            preventSelfMsg: false,
            persistedFiles: false,
            redirectPicPath: false,
            markerStyle: 'badge',
            filterMode: 'all',
            filterPeers: [],
            customColor: false,
            customTextColor: {
                light: '#ff6666',
                dark: '#c70000'
            }
        },
        antiRecallPreservation: {
            stagingWindow: { value: 24, unit: 'HOUR' },
            stagingCapacity: { value: '5', unit: 'GB' },
            closedLidEnabled: false
        },
        receivedFileAutoDownload: {
            enabled: false,
            groups: [],
            sizeRange: {
                min: { value: '0.5', unit: 'KB' },
                max: { value: '600', unit: 'MB' }
            }
        },
        interfaceTweaks: {
            inlineMediaViewer: false,
            inlineMediaBackground: 'black',
            openEmojiAsImage: false,
            singleClickMediaViewer: false,
            showFullUnreadCount: false,
            contextMenuOrder: {
                enabled: false,
                scopes: {
                    message: { items: [], catalog: [] },
                    avatar: { items: [], catalog: [] },
                    recent: { items: [], catalog: [] }
                }
            },
            imageViewerOptimization: false,
            activeQrScan: false,
            singleMediaViewer: false,
            singleForwardViewer: false,
            singleForwardGroupIsolation: false,
            preserveChatScrollPosition: false,
            blockWindowShake: false,
            goBackMainList: false,
            preventMessageDrag: false,
            preventRecentContactDrag: false,
            preventChatToolbarHoverExpand: false,
            preventProfileCardHover: false,
            deleteBubbleSkin: false,
            hiddenWeatherBtn: false,
            hiddenClassicBtn: false,
            hiddenHelpBtn: false,
            hiddenLockBtn: false,
            hiddenLogoutBtn: false,
            hiddenUpdateBtnAndNotice: false,
            removeVipColor: false
        },
        sideBar: {
            top: [],
            bottom: []
        },
        topFuncBar: [],
        chatFuncBar: [],
        debug: {
            enabled: false
        }
    };
    let currentConfig = clonePlain(DEFAULT_CONFIG);
    let currentAntiRecallStatus = null;
    let configReady = false;
    let repeatResizeObserver = null;
    let repeatRefreshTimer = 0;
    let pokeMenuRequestId = 0;
    let contextMenuOrderController = null;
    let messageContextMenuActionsInstalled = false;
    let messageImageController = null;
    let reactionLimitController = null;
    let fakeForwardEditor = null;
    let messagePacketEditor = null;
    let windowShakeSending = false;
    let recallFilterEditor = null;
    let autoDownloadPeerEditor = null;
    let autoReactionEditor = null;
    let localStickerController = null;
    let localStickerManager = null;
    let messageImageManager = null;
    let onlineVoiceSourceManager = null;
    let interfaceObserver = null;
    let interfaceRefreshTimer = 0;
    let unreadCountObserver = null;
    let unreadCountObservedRoot = null;
    let unreadCountRefreshTimer = 0;
    let preventDragActive = false;
    let imageViewerDrag = null;
    let emojiImageOpenUntil = 0;
    const nativeMediaDispatchEvents = new WeakSet();
    let messageBadgeObserver = null;
    let messageBadgeResizeObserver = null;
    let messageBadgeRefreshTimer = 0;
    let registeredPokeAccountUin = '';
    let lastPokeAccountProbeAt = 0;
    let lastPokeAccountSyncAt = 0;
    let pendingAvatarPoke = null;
    let suppressAvatarClicksUntil = 0;
    let pokeAccountRegistration = null;
    let nativeMenuSuppressionObserver = null;
    let nativeMenuSuppressionTimer = 0;
    let qrScanInFlight = false;
    let activeRepeatPeerSignature = '';
    let simplifyBarObserver = null;
    let simplifyObservedContainers = [];
    let simplifyConfigSaveTimer = 0;
    let labeledHiddenElements = new Set();
    let activeShortcutCapture = null;
    let rendererReadyDiagnosticSent = false;
    let lastChatScrollInputAt = 0;
    let lastUnexpectedChatScrollAt = 0;
    let activeChatScrollTarget = null;
    let chatScrollGuard = null;
    let currentUpdateState = {
        status: 'idle',
        supported: true,
        currentVersion: '',
        latestVersion: '',
        pendingVersion: '',
        reason: ''
    };
    const discoveredSimplifyItems = {
        sideTop: new Map(),
        sideBottom: new Map(),
        topFunc: new Map(),
        chatFunc: new Map()
    };
    const preventDragMouseButtons = new Set([1, 4, 8, 16]);
    const repeatButtonRecords = new WeakMap();
    const pokeAvatarAnimations = new WeakMap();
    const recalledPokeMessageIds = new Set();
    const panelActionFeedbackTimers = new WeakMap();
    const chatScrollDiagnosticSnapshots = new WeakMap();

    if (window.__qqntToolboxRendererInstalled) {
        return;
    }
    window.__qqntToolboxRendererInstalled = true;

    function text(value) {
        return value;
    }

    function clonePlain(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function mergeConfig(value, defaults = DEFAULT_CONFIG) {
        const source = value && typeof value === 'object' ? value : {};
        const result = Array.isArray(defaults) ? [] : {};
        for (const [key, defaultValue] of Object.entries(defaults)) {
            const sourceValue = source[key];
            if (defaultValue && typeof defaultValue === 'object' && !Array.isArray(defaultValue)) {
                result[key] = mergeConfig(sourceValue, defaultValue);
            } else {
                result[key] = typeof sourceValue === typeof defaultValue ? sourceValue : defaultValue;
            }
        }
        return result;
    }

    function getRecallPeerDescriptor(value) {
        const chatType = Number(value?.chatType || value?.peer?.chatType) || 0;
        const peerUid = String(value?.peerUid || value?.peerUin || value?.peer?.peerUid || value?.peer?.peerUin || '').trim();
        if (!chatType || !peerUid) {
            return null;
        }
        return {
            key: `${chatType}:${peerUid}`,
            chatType,
            peerUid,
            label: String(value?.label || '').trim().slice(0, 80)
        };
    }

    function normalizeDecimalSizeSetting(value, fallback, units) {
        const rawValue = String(value?.value ?? '').trim();
        const unit = String(value?.unit || '').trim().toUpperCase();
        return /^(0|[1-9]\d*)(?:\.\d{1,3})?$/.test(rawValue) && units.includes(unit)
            ? { value: rawValue, unit }
            : { ...fallback };
    }

    function normalizeRendererConfig(value) {
        const config = mergeConfig(value);
        config.messageTweaks.messageToImageDirectory = String(
            config.messageTweaks.messageToImageDirectory || ''
        ).trim().slice(0, 1024);
        config.messageTweaks.messageToImageFileNamePattern = String(
            config.messageTweaks.messageToImageFileNamePattern || ''
        ).trim().slice(0, 128) || DEFAULT_MESSAGE_IMAGE_FILE_NAME_PATTERN;
        if (!RECALL_MARKER_STYLE_VALUES.has(config.preventRecall.markerStyle)) {
            config.preventRecall.markerStyle = DEFAULT_CONFIG.preventRecall.markerStyle;
        }
        if (!RECALL_FILTER_MODE_VALUES.has(config.preventRecall.filterMode)) {
            config.preventRecall.filterMode = DEFAULT_CONFIG.preventRecall.filterMode;
        }
        const peers = new Map();
        for (const source of Array.isArray(config.preventRecall.filterPeers)
            ? config.preventRecall.filterPeers
            : []) {
            const peer = getRecallPeerDescriptor(source);
            if (peer && !peers.has(peer.key) && peers.size < 256) {
                peers.set(peer.key, peer);
            }
        }
        config.preventRecall.filterPeers = Array.from(peers.values());
        const downloadGroups = new Map();
        for (const source of Array.isArray(config.receivedFileAutoDownload.groups)
            ? config.receivedFileAutoDownload.groups
            : []) {
            const peer = getRecallPeerDescriptor(source);
            if (peer?.chatType === 2 && !downloadGroups.has(peer.key) && downloadGroups.size < 256) {
                downloadGroups.set(peer.key, peer);
            }
        }
        config.receivedFileAutoDownload.groups = Array.from(downloadGroups.values());
        config.receivedFileAutoDownload.sizeRange = {
            min: normalizeDecimalSizeSetting(
                config.receivedFileAutoDownload.sizeRange?.min,
                DEFAULT_CONFIG.receivedFileAutoDownload.sizeRange.min,
                ['B', 'KB', 'MB', 'GB']
            ),
            max: normalizeDecimalSizeSetting(
                config.receivedFileAutoDownload.sizeRange?.max,
                DEFAULT_CONFIG.receivedFileAutoDownload.sizeRange.max,
                ['B', 'KB', 'MB', 'GB']
            )
        };
        const windowValue = Number(config.antiRecallPreservation.stagingWindow?.value);
        const windowUnit = String(config.antiRecallPreservation.stagingWindow?.unit || '').toUpperCase();
        config.antiRecallPreservation.stagingWindow = Number.isSafeInteger(windowValue) &&
            ['MINUTE', 'HOUR', 'DAY'].includes(windowUnit)
            ? { value: windowValue, unit: windowUnit }
            : { ...DEFAULT_CONFIG.antiRecallPreservation.stagingWindow };
        config.antiRecallPreservation.stagingCapacity = normalizeDecimalSizeSetting(
            config.antiRecallPreservation.stagingCapacity,
            DEFAULT_CONFIG.antiRecallPreservation.stagingCapacity,
            ['MB', 'GB']
        );
        const emojiIds = new Set();
        for (const value of Array.isArray(config.entertainment.autoReaction.emojiIds)
            ? config.entertainment.autoReaction.emojiIds
            : []) {
            const id = String(value ?? '').trim();
            if (/^\d{1,16}$/.test(id) && emojiIds.size < MAX_AUTO_REACTION_EMOJIS) {
                emojiIds.add(id);
            }
        }
        config.entertainment.autoReaction.emojiIds = Array.from(emojiIds);
        for (const [key, maxLength] of [
            ['proxyUrl', 2048],
            ['githubMirror', 2048],
            ['githubToken', 512]
        ]) {
            config.network[key] = String(config.network[key] || '')
                .replace(/[\r\n]+/g, '')
                .trim()
                .slice(0, maxLength);
        }
        return config;
    }

    function getBridge() {
        return window.qqnt_toolbox || null;
    }

    async function waitForBridge(timeoutMs = 5000) {
        const deadline = Date.now() + timeoutMs;
        while (Date.now() < deadline) {
            const bridge = getBridge();
            if (bridge?.getConfig) {
                return bridge;
            }
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        return getBridge();
    }

    function recordRendererDiagnostic(event, details = {}, level = 'info') {
        if (!isConfigEnabled('debug.enabled')) {
            return;
        }
        const recordEvent = getBridge()?.recordDiagnosticEvent;
        if (typeof recordEvent !== 'function') {
            return;
        }
        try {
            Promise.resolve(recordEvent({ level, event, details })).catch(() => {});
        } catch {
        }
    }

    function getChatPeerSignature() {
        const peer = getPeerFromRecord({});
        return peer
            ? `${peer.chatType}:${peer.peerUid}:${peer.guildId || ''}`
            : '';
    }

    function getChatScrollTarget(value) {
        const target = value instanceof Element ? value : null;
        if (!target || target.scrollHeight <= target.clientHeight + 2) {
            return null;
        }
        const chatArea = target.matches('.chat-msg-area')
            ? target
            : target.closest('.chat-msg-area');
        return chatArea && target.querySelector('.message, .ml-item') ? target : null;
    }

    function findChatScrollTarget(value = null) {
        const origin = value instanceof Element ? value : null;
        const chatArea = origin?.matches('.chat-msg-area')
            ? origin
            : origin?.closest?.('.chat-msg-area');
        for (let candidate = origin; candidate; candidate = candidate.parentElement) {
            const target = getChatScrollTarget(candidate);
            if (target) {
                activeChatScrollTarget = target;
                return target;
            }
            if (candidate === chatArea) {
                break;
            }
        }
        return null;
    }

    function captureChatScrollGuard(reason, value = null, waitingForFocus = false) {
        if (currentConfig.interfaceTweaks.preserveChatScrollPosition !== true ||
            isForwardRecordWindow() || isSearchChatRecordWindow()) {
            chatScrollGuard = null;
            return;
        }
        const target = findChatScrollTarget(value);
        const peerSignature = getChatPeerSignature();
        if (!target || !peerSignature) {
            chatScrollGuard = null;
            return;
        }
        chatScrollGuard = {
            target,
            reason,
            peerSignature,
            scrollTop: target.scrollTop,
            scrollHeight: target.scrollHeight,
            clientHeight: target.clientHeight,
            waitingForFocus,
            expiresAt: waitingForFocus ? Number.POSITIVE_INFINITY : performance.now() + 2500
        };
    }

    function rememberChatScrollInputTarget(event) {
        const target = event.target instanceof Element ? event.target : document.activeElement;
        if (!target?.closest?.('.chat-msg-area')) {
            return null;
        }
        findChatScrollTarget(target);
        return target;
    }

    function clearChatScrollGuardForUserInput() {
        lastChatScrollInputAt = performance.now();
        chatScrollGuard = null;
    }

    function noteChatPointerInput(event) {
        const target = rememberChatScrollInputTarget(event);
        if (target?.closest?.('.v-scrollbar-track')) {
            clearChatScrollGuardForUserInput();
        }
    }

    function noteChatScrollInput(event) {
        if (rememberChatScrollInputTarget(event)) {
            clearChatScrollGuardForUserInput();
        }
    }

    function noteChatScrollKeyInput(event) {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key) &&
            document.querySelector('.chat-msg-area')) {
            clearChatScrollGuardForUserInput();
        }
    }

    function handleChatScroll(event) {
        const target = getChatScrollTarget(event.target);
        if (!target) {
            return;
        }
        activeChatScrollTarget = target;
        const now = performance.now();
        const peerSignature = getChatPeerSignature();
        const current = {
            peerSignature,
            scrollTop: target.scrollTop,
            scrollHeight: target.scrollHeight,
            clientHeight: target.clientHeight
        };

        if (currentConfig.interfaceTweaks.preserveChatScrollPosition !== true) {
            chatScrollGuard = null;
        }
        const guard = chatScrollGuard;
        if (guard) {
            const invalid = guard.target !== target ||
                !target.isConnected ||
                current.peerSignature !== guard.peerSignature ||
                current.scrollHeight !== guard.scrollHeight ||
                current.clientHeight !== guard.clientHeight ||
                (!guard.waitingForFocus && now > guard.expiresAt);
            if (invalid) {
                chatScrollGuard = null;
            } else if (Math.abs(current.scrollTop - guard.scrollTop) > 12) {
                const attemptedScrollTop = current.scrollTop;
                chatScrollGuard = null;
                target.scrollTop = guard.scrollTop;
                chatScrollDiagnosticSnapshots.set(target, {
                    ...current,
                    scrollTop: guard.scrollTop
                });
                recordRendererDiagnostic('chat-scroll.restored', {
                    reason: guard.reason,
                    delta: Math.round(attemptedScrollTop - guard.scrollTop),
                    scrollTop: Math.round(guard.scrollTop),
                    focused: document.hasFocus()
                });
                return;
            }
        }

        if (!isConfigEnabled('debug.enabled')) {
            return;
        }
        const previous = chatScrollDiagnosticSnapshots.get(target);
        chatScrollDiagnosticSnapshots.set(target, current);
        if (now - lastChatScrollInputAt < 1000) {
            return;
        }
        const delta = current.scrollTop - Number(previous?.scrollTop || 0);
        if (!previous || previous.peerSignature !== peerSignature || delta >= -12 ||
            now - lastUnexpectedChatScrollAt < 2000) {
            return;
        }
        lastUnexpectedChatScrollAt = now;
        recordRendererDiagnostic('chat-scroll.unexpected-upward', {
            delta: Math.round(delta),
            scrollTop: Math.round(current.scrollTop),
            scrollHeightDelta: Math.round(current.scrollHeight - previous.scrollHeight),
            clientHeightDelta: Math.round(current.clientHeight - previous.clientHeight),
            focused: document.hasFocus(),
            guardReason: chatScrollGuard?.reason || ''
        }, 'warn');
    }

    function handleChatWindowBlur() {
        captureChatScrollGuard('window-focus', activeChatScrollTarget, true);
    }

    function handleChatWindowFocus() {
        rememberActiveRepeatPeer();
        if (currentConfig.interfaceTweaks.preserveChatScrollPosition !== true) {
            chatScrollGuard = null;
            return;
        }
        if (!chatScrollGuard?.waitingForFocus) {
            return;
        }
        if (chatScrollGuard.target?.isConnected &&
            chatScrollGuard.peerSignature === getChatPeerSignature()) {
            chatScrollGuard.waitingForFocus = false;
            chatScrollGuard.expiresAt = performance.now() + 2500;
        } else {
            chatScrollGuard = null;
        }
    }

    function syncRendererReadyDiagnostic() {
        if (!isConfigEnabled('debug.enabled')) {
            rendererReadyDiagnosticSent = false;
            return;
        }
        if (rendererReadyDiagnosticSent) {
            return;
        }
        rendererReadyDiagnosticSent = true;
        recordRendererDiagnostic('ready', {
            forwardDetail: isForwardRecordWindow(),
            recordWindow: isSearchChatRecordWindow(),
            repeatMode: isConfigEnabled('repeatMessage.showInContextMenu') ? 'context-menu' : 'side-button',
            inlineMedia: isConfigEnabled('interfaceTweaks.inlineMediaViewer')
        });
    }

    function getByPath(object, path) {
        return String(path).split('.').reduce((value, key) => value?.[key], object);
    }

    function setByPath(object, path, value) {
        const keys = String(path).split('.');
        let target = object;
        for (const key of keys.slice(0, -1)) {
            if (!target[key] || typeof target[key] !== 'object') {
                target[key] = {};
            }
            target = target[key];
        }
        target[keys[keys.length - 1]] = value;
    }

    function isFeatureEnabled(path) {
        return getByPath(currentConfig, path) !== false;
    }

    function isConfigEnabled(path) {
        return getByPath(currentConfig, path) === true;
    }

    function getContextMenuOrderController() {
        if (!contextMenuOrderController) {
            contextMenuOrderController = createContextMenuOrderController({
                getConfig: () => getByPath(currentConfig, 'interfaceTweaks.contextMenuOrder'),
                saveScopes: scopes => setConfigValue('interfaceTweaks.contextMenuOrder.scopes', scopes),
                resolveMessageElement: element => {
                    const messageElement = getMessageElementFromElement(element);
                    return messageElement && findMessageRecordFromElement(messageElement)
                        ? messageElement
                        : null;
                }
            });
            window.__qqntToolboxContextMenu = contextMenuOrderController;
            window.__qqntToolboxMessageContextMenu = contextMenuOrderController;
        }
        return contextMenuOrderController;
    }

    function getReactionLimitController() {
        if (!reactionLimitController) {
            reactionLimitController = createReactionLimitController({
                getCatalog: () => getBridge()?.getReactionEmojiCatalog?.() || [],
                getPeer: getPeerFromRecord,
                resolveRecord: findMessageRecordFromElement,
                sendReaction: async payload => {
                    const result = await getBridge()?.setMessageReaction?.(payload);
                    if (result && result.ok === false) {
                        throw new Error(result.reason || 'Reaction failed.');
                    }
                },
                onError: error => {
                    if (isConfigEnabled('debug.enabled')) {
                        console.warn('[QQNT Toolbox] Reaction failed:', error);
                    }
                }
            });
        }
        return reactionLimitController;
    }

    function getRecallFilterEditor() {
        if (!recallFilterEditor) {
            recallFilterEditor = createRecallFilterEditor({
                getContacts: () => getBridge()?.getRecallContacts?.() || [],
                getMode: () => currentConfig.preventRecall.filterMode,
                getSelected: () => currentConfig.preventRecall.filterPeers,
                save: peers => setConfigValue('preventRecall.filterPeers', peers)
            });
        }
        return recallFilterEditor;
    }

    function getAutoDownloadPeerEditor() {
        if (!autoDownloadPeerEditor) {
            autoDownloadPeerEditor = createRecallFilterEditor({
                title: text('自动下载群白名单'),
                searchPlaceholder: text('搜索群聊'),
                modeText: text('仅所选群聊中的普通文件会按大小范围进入防撤回暂存'),
                allowedChatTypes: [2],
                getContacts: async () => (await (getBridge()?.getRecallContacts?.() || []))
                    .filter(contact => Number(contact?.chatType) === 2),
                getSelected: () => currentConfig.receivedFileAutoDownload.groups,
                save: groups => setConfigValue('receivedFileAutoDownload.groups', groups)
            });
        }
        return autoDownloadPeerEditor;
    }

    function getAutoReactionEditor() {
        if (!autoReactionEditor) {
            autoReactionEditor = createAutoReactionEditor({
                getCatalog: () => getBridge()?.getAutoReactionEmojiCatalog?.() || [],
                getSelected: () => currentConfig.entertainment.autoReaction.emojiIds,
                save: emojiIds => setConfigValue(
                    'entertainment.autoReaction.emojiIds',
                    emojiIds
                )
            });
        }
        return autoReactionEditor;
    }

    function getLocalStickerManager() {
        if (!localStickerManager) {
            localStickerManager = createLocalStickerManager({
                getConfig: () => currentConfig.localStickers,
                getStore: options => getBridge()?.getLocalStickers?.(options),
                saveSettings: patch => setConfigValue('localStickers', {
                    ...currentConfig.localStickers,
                    ...(patch && typeof patch === 'object' ? patch : {})
                }),
                chooseDirectory: () => getBridge()?.chooseLocalStickerDirectory?.(),
                openDirectory: () => getBridge()?.openLocalStickerDirectory?.(),
                saveOrder: async packPaths => {
                    const result = await getBridge()?.updateLocalStickerPackOrder?.(packPaths);
                    if (result?.ok) {
                        localStickerController?.refresh(false).catch(() => {});
                    }
                    return result;
                },
                deleteSticker: async filePath => {
                    localStickerController?.releasePreview(filePath);
                    const result = await getBridge()?.deleteLocalSticker?.(filePath);
                    localStickerController?.refresh(false).catch(() => {});
                    return result;
                },
                deletePack: async (packPath, stickerPaths) => {
                    for (const filePath of Array.isArray(stickerPaths) ? stickerPaths : []) {
                        localStickerController?.releasePreview(filePath);
                    }
                    const result = await getBridge()?.deleteLocalStickerPack?.(packPath);
                    localStickerController?.refresh(false).catch(() => {});
                    return result;
                },
                chooseTool: tool => getBridge()?.chooseLocalStickerTool?.(tool),
                inspectEnvironment: () => getBridge()?.getLocalStickerEnvironment?.(),
                openToolDownload: tool => getBridge()?.openLocalStickerToolDownload?.(tool),
                download: async url => {
                    const result = await getBridge()?.downloadTelegramStickers?.(url);
                    if (result?.ok) {
                        localStickerController?.refresh(false).catch(() => {});
                    }
                    return result;
                }
            });
        }
        return localStickerManager;
    }

    function getMessageImageManager() {
        if (!messageImageManager) {
            messageImageManager = createMessageImageManager({
                getState: () => getBridge()?.getMessageImageLibrary?.(),
                action: request => getBridge()?.runMessageImageLibraryAction?.(request)
            });
        }
        return messageImageManager;
    }

    function getOnlineVoiceSourceManager() {
        if (!onlineVoiceSourceManager) {
            onlineVoiceSourceManager = createOnlineSourceManager({
                getState: () => getBridge()?.getOnlineVoiceSources?.(),
                action: request => getBridge()?.runOnlineVoiceSourceAction?.(request)
            });
        }
        return onlineVoiceSourceManager;
    }

    function syncReactionLimitFeature() {
        getReactionLimitController().sync({
            removeLimit: isConfigEnabled('messageTweaks.removeReactionLimit'),
            keepOpen: isConfigEnabled('messageTweaks.keepReactionPanelOpen')
        });
    }

    function getPanelState() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            return {
                ...DEFAULT_PANEL_STATE,
                ...saved,
                groups: {
                    ...DEFAULT_PANEL_STATE.groups,
                    ...(saved.groups || {})
                }
            };
        } catch {
            return clonePlain(DEFAULT_PANEL_STATE);
        }
    }

    function setPanelState(nextState) {
        const currentState = getPanelState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            ...currentState,
            ...nextState,
            groups: {
                ...currentState.groups,
                ...(nextState.groups || {})
            }
        }));
    }

    function isPanelGroupExpanded(groupId) {
        return getPanelState().groups?.[groupId] !== false;
    }

    function setPanelGroupExpanded(groupId, expanded) {
        setPanelState({
            groups: {
                [groupId]: expanded
            }
        });
    }

    function hasSavedPanelPosition(state = getPanelState()) {
        return state.hasUserPosition === true &&
            Number.isFinite(Number(state.x)) &&
            Number.isFinite(Number(state.y));
    }

    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    function clampPanelPosition(panel, x, y) {
        const rect = panel.getBoundingClientRect();
        const margin = 8;
        return {
            x: clamp(x, margin, Math.max(margin, window.innerWidth - rect.width - margin)),
            y: clamp(y, margin, Math.max(margin, window.innerHeight - rect.height - margin))
        };
    }

    function centerPosition(panel) {
        const rect = panel.getBoundingClientRect();
        return {
            x: Math.max(8, Math.round((window.innerWidth - rect.width) / 2)),
            y: Math.max(8, Math.round((window.innerHeight - rect.height) / 2))
        };
    }

    function applyPosition(panel, x, y) {
        const position = clampPanelPosition(panel, x, y);
        panel.style.left = `${position.x}px`;
        panel.style.top = `${position.y}px`;
        panel.style.right = 'auto';
        panel.style.bottom = 'auto';
        return position;
    }

    function injectStyle() {
        if (document.getElementById(STYLE_ID)) {
            return;
        }
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
#${PANEL_ID} {
    position: fixed;
    z-index: 2147483000;
    -webkit-app-region: no-drag;
    width: min(360px, calc(100vw - 16px));
    height: clamp(400px, 68vh, 560px);
    max-height: calc(100vh - 16px);
    box-sizing: border-box;
    color: var(--text-primary, var(--text-01, #1f2329));
    background: var(--bg_top_light, var(--background-05, var(--background-01, #ffffff)));
    border: 1px solid var(--border-level-1-color, var(--divider, rgba(0, 0, 0, .08)));
    border-radius: 8px;
    box-shadow: var(--shadow-bg-middle-primary, 0 18px 48px rgba(0, 0, 0, .18));
    font: 13px/1.45 var(--font-family, "Microsoft YaHei UI", "Microsoft YaHei", sans-serif);
    overflow: hidden;
    user-select: none;
    display: flex;
    flex-direction: column;
}
#${PANEL_ID}[hidden] {
    display: none;
}
#${PANEL_ID} .qqnt-toolbox-titlebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 42px;
    padding: 0 10px 0 14px;
    box-sizing: border-box;
    border-bottom: 1px solid var(--border-level-1-color, var(--divider, rgba(0, 0, 0, .06)));
    cursor: move;
    flex: none;
}
#${PANEL_ID} .qqnt-toolbox-title {
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
#${PANEL_ID} .qqnt-toolbox-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    color: var(--text-secondary, var(--text-02, #6b7280));
    background: transparent;
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
}
#${PANEL_ID} .qqnt-toolbox-close:hover {
    color: var(--text-primary, var(--text-01, #1f2329));
    background: var(--background-02, rgba(127, 127, 127, .12));
}
#${PANEL_ID} .qqnt-toolbox-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    flex: 1;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
}
#${PANEL_ID} .qqnt-toolbox-category-title {
    flex: none;
    margin: 12px 4px 2px;
    color: var(--text-primary, var(--text-01, #1f2329));
    font-size: 14px;
    font-weight: 700;
    line-height: 24px;
}
#${PANEL_ID} .qqnt-toolbox-category-title:first-child {
    margin-top: 0;
}
#${PANEL_ID} .qqnt-toolbox-section {
    display: grid;
    flex: none;
    min-height: 0;
    border-radius: 8px;
    background: var(--fill_light_primary, var(--background-02, rgba(127, 127, 127, .06)));
    overflow: hidden;
}
#${PANEL_ID} .qqnt-toolbox-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 42px;
    padding: 0 12px;
    border: 0;
    color: var(--text-primary, var(--text-01, #1f2329));
    background: transparent;
    font: inherit;
    cursor: pointer;
}
#${PANEL_ID} .qqnt-toolbox-section-header:hover {
    background: var(--overlay_hover, var(--background-02, rgba(127, 127, 127, .08)));
}
#${PANEL_ID} .qqnt-toolbox-section-title {
    min-width: 0;
    font-size: 13px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#${PANEL_ID} .qqnt-toolbox-section-icon {
    flex: none;
    width: 8px;
    height: 8px;
    margin-left: 10px;
    border-right: 1.5px solid currentColor;
    border-bottom: 1.5px solid currentColor;
    opacity: .72;
    transform: rotate(45deg);
    transition: transform .16s ease;
}
#${PANEL_ID} .qqnt-toolbox-section[data-collapsed="true"] .qqnt-toolbox-section-icon {
    transform: rotate(-45deg);
}
#${PANEL_ID} .qqnt-toolbox-section-content {
    display: grid;
    gap: 0;
    padding: 0 10px 8px;
}
#${PANEL_ID} .qqnt-toolbox-section-content[hidden] {
    display: none;
}
#${PANEL_ID} .qqnt-toolbox-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
    gap: 12px;
    padding: 8px 2px;
    box-sizing: border-box;
    border-top: 1px solid var(--border-level-1-color, var(--divider, rgba(0, 0, 0, .06)));
    background: transparent;
}
#${PANEL_ID} .qqnt-toolbox-section-content .qqnt-toolbox-item:first-child {
    border-top: 0;
}
#${PANEL_ID} .qqnt-toolbox-item[data-child="true"] {
    width: calc(100% - 34px);
    margin-left: 34px;
}
#${PANEL_ID} .qqnt-toolbox-item[data-child="true"] .qqnt-toolbox-item-name {
    font-size: 13px;
    font-weight: 500;
}
#${PANEL_ID} .qqnt-toolbox-item[data-child-level="2"] {
    width: calc(100% - 68px);
    margin-left: 68px;
}
#${PANEL_ID} .qqnt-toolbox-item[data-disabled="true"] {
    opacity: .56;
}
#${PANEL_ID} .qqnt-toolbox-item-main {
    min-width: 0;
    display: grid;
    gap: 2px;
}
#${PANEL_ID} .qqnt-toolbox-item-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#${PANEL_ID} .qqnt-toolbox-item-meta {
    color: var(--text-secondary, var(--text-02, #6b7280));
    font-size: 12px;
}
#${PANEL_ID} .qqnt-toolbox-switch {
    flex: none;
    position: relative;
    width: 42px;
    height: 24px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    outline: 0;
    background: rgba(127, 127, 127, .35);
    cursor: pointer;
    transition: background-color .16s ease;
}
#${PANEL_ID} .qqnt-toolbox-switch::before {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .22);
    transition: transform .16s ease;
}
#${PANEL_ID} .qqnt-toolbox-switch[data-checked="true"] {
    background: var(--brand_standard, var(--brand-primary, #2f6bff));
}
#${PANEL_ID} .qqnt-toolbox-switch[data-checked="true"]::before {
    transform: translateX(18px);
}
#${PANEL_ID} .qqnt-toolbox-switch:disabled {
    cursor: default;
    opacity: .58;
}
#${PANEL_ID} .qqnt-toolbox-action {
    flex: none;
    min-width: 64px;
    height: 30px;
    padding: 0 12px;
    border: 1px solid var(--border-level-1-color, var(--divider, rgba(127, 127, 127, .22)));
    border-radius: 6px;
    color: var(--text-primary, var(--text-01, #1f2329));
    background: var(--background-02, rgba(127, 127, 127, .08));
    font: inherit;
    cursor: pointer;
}
#${PANEL_ID} .qqnt-toolbox-action:hover:not(:disabled) {
    background: var(--overlay_hover, rgba(127, 127, 127, .14));
}
#${PANEL_ID} .qqnt-toolbox-action:disabled {
    cursor: default;
    opacity: .58;
}
#${PANEL_ID} .qqnt-toolbox-swatches {
    display: flex;
    flex: none;
    gap: 3px;
    padding: 2px;
    border-radius: 6px;
    background: var(--fill_light_primary, var(--background-02, rgba(127, 127, 127, .10)));
}
#${PANEL_ID} .qqnt-toolbox-swatch {
    display: grid;
    place-items: center;
    width: 27px;
    height: 27px;
    padding: 0;
    border: 1px solid transparent;
    border-radius: 5px;
    outline: 0;
    background: transparent;
    cursor: pointer;
}
#${PANEL_ID} .qqnt-toolbox-swatch:hover:not(:disabled) {
    background: var(--overlay_hover, rgba(127, 127, 127, .16));
}
#${PANEL_ID} .qqnt-toolbox-swatch[data-checked="true"] {
    border-color: var(--brand_standard, var(--brand-primary, #2f6bff));
    background: var(--overlay_hover, rgba(127, 127, 127, .14));
}
#${PANEL_ID} .qqnt-toolbox-swatch:focus-visible {
    box-shadow: 0 0 0 2px rgba(47, 107, 255, .3);
}
#${PANEL_ID} .qqnt-toolbox-swatch:disabled {
    cursor: default;
}
#${PANEL_ID} .qqnt-toolbox-swatch-sample {
    width: 16px;
    height: 16px;
    box-sizing: border-box;
    border: 1px solid rgba(127, 127, 127, .52);
    border-radius: 3px;
}
#${PANEL_ID} .qqnt-toolbox-swatch[data-value="transparent"] .qqnt-toolbox-swatch-sample {
    background: conic-gradient(#b8bcc4 25%, #fff 0 50%, #b8bcc4 0 75%, #fff 0) 0 0 / 8px 8px;
}
#${PANEL_ID} .qqnt-toolbox-swatch[data-value="white"] .qqnt-toolbox-swatch-sample {
    background: #fff;
}
#${PANEL_ID} .qqnt-toolbox-swatch[data-value="semi"] .qqnt-toolbox-swatch-sample {
    background:
        linear-gradient(#222222eb, #222222eb),
        conic-gradient(#b8bcc4 25%, #fff 0 50%, #b8bcc4 0 75%, #fff 0) 0 0 / 8px 8px;
}
#${PANEL_ID} .qqnt-toolbox-swatch[data-value="black"] .qqnt-toolbox-swatch-sample {
    background: #000;
}
#${PANEL_ID} .qqnt-toolbox-choices {
    display: flex;
    flex: none;
    gap: 3px;
    padding: 2px;
    border-radius: 6px;
    background: var(--fill_light_primary, var(--background-02, rgba(127, 127, 127, .10)));
}
#${PANEL_ID} .qqnt-toolbox-choice {
    min-width: 42px;
    height: 26px;
    padding: 0 8px;
    border: 1px solid transparent;
    border-radius: 5px;
    outline: 0;
    color: var(--text-secondary, var(--text-02, #6b7280));
    background: transparent;
    font: inherit;
    font-size: 12px;
    white-space: nowrap;
    cursor: pointer;
}
#${PANEL_ID} .qqnt-toolbox-choice:hover:not(:disabled) {
    color: var(--text-primary, var(--text-01, #1f2329));
    background: var(--overlay_hover, rgba(127, 127, 127, .16));
}
#${PANEL_ID} .qqnt-toolbox-choice[data-checked="true"] {
    color: var(--brand_standard, var(--brand-primary, #2f6bff));
    border-color: var(--brand_standard, var(--brand-primary, #2f6bff));
    background: var(--overlay_hover, rgba(127, 127, 127, .14));
}
#${PANEL_ID} .qqnt-toolbox-choice[data-checked="true"]:hover:not(:disabled) {
    color: var(--brand_standard, var(--brand-primary, #2f6bff));
}
#${PANEL_ID} .qqnt-toolbox-choice:focus-visible {
    box-shadow: 0 0 0 2px rgba(47, 107, 255, .3);
}
#${PANEL_ID} .qqnt-toolbox-choice:disabled {
    cursor: default;
}
#${PANEL_ID} .qqnt-toolbox-action[data-danger="true"] {
    color: #ff5a5f;
    border-color: rgba(255, 90, 95, .35);
    background: rgba(255, 90, 95, .10);
}
#${PANEL_ID} .qqnt-toolbox-action[data-result="success"] {
    color: var(--brand_standard, var(--brand-primary, #2f6bff));
}
#${PANEL_ID} .qqnt-toolbox-action[data-result="error"] {
    color: #ff5a5f;
}
#${PANEL_ID} .qqnt-toolbox-color-pair {
    flex: none;
    display: flex;
    width: 64px;
    height: 26px;
    border: 1px solid var(--border-level-1-color, var(--divider, rgba(127, 127, 127, .22)));
    border-radius: 6px;
    overflow: hidden;
    background: var(--background-02, rgba(127, 127, 127, .08));
}
#${PANEL_ID} .qqnt-toolbox-color-input {
    width: 32px;
    height: 26px;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
}
#${PANEL_ID} .qqnt-toolbox-color-input:disabled {
    cursor: default;
}
#${PANEL_ID} .qqnt-toolbox-color-input::-webkit-color-swatch-wrapper {
    padding: 0;
}
#${PANEL_ID} .qqnt-toolbox-color-input::-webkit-color-swatch {
    border: 0;
}
#${PANEL_ID} .qqnt-toolbox-password-input,
#${PANEL_ID} .qqnt-toolbox-text-input {
    flex: none;
    width: 128px;
    height: 30px;
    padding: 0 9px;
    box-sizing: border-box;
    border: 1px solid var(--border-level-1-color, var(--divider, rgba(127, 127, 127, .22)));
    border-radius: 6px;
    outline: 0;
    color: var(--text-primary, var(--text_primary, var(--text-01, #1f2329))) !important;
    -webkit-text-fill-color: var(--text-primary, var(--text_primary, var(--text-01, #1f2329))) !important;
    caret-color: var(--text-primary, var(--text_primary, var(--text-01, #1f2329)));
    background: var(--fill_light_primary, var(--background-02, rgba(127, 127, 127, .12))) !important;
    font: inherit;
    user-select: text;
}
#${PANEL_ID} .qqnt-toolbox-password-input:focus,
#${PANEL_ID} .qqnt-toolbox-text-input:focus {
    border-color: var(--brand_standard, var(--brand-primary, #2f6bff));
    background: var(--overlay_hover, var(--fill_light_primary, rgba(127, 127, 127, .18))) !important;
}
#${PANEL_ID} .qqnt-toolbox-password-input:disabled,
#${PANEL_ID} .qqnt-toolbox-text-input:disabled {
    cursor: default;
    opacity: .58;
}
#${PANEL_ID} .qqnt-toolbox-number-control {
    flex: none;
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--text-secondary, var(--text-02, #6b7280));
    font-size: 12px;
}
#${PANEL_ID} .qqnt-toolbox-number-input {
    width: 56px;
    height: 28px;
    padding: 0 5px;
    box-sizing: border-box;
    border: 1px solid var(--border-level-1-color, var(--divider, rgba(127, 127, 127, .22)));
    border-radius: 6px;
    outline: 0;
    color: var(--text-primary, var(--text_primary, var(--text-01, #1f2329))) !important;
    -webkit-text-fill-color: var(--text-primary, var(--text_primary, var(--text-01, #1f2329))) !important;
    caret-color: var(--text-primary, var(--text_primary, var(--text-01, #1f2329)));
    background: var(--fill_light_primary, var(--background-02, rgba(127, 127, 127, .12))) !important;
    font: inherit;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: center;
    user-select: text;
    appearance: none;
    -moz-appearance: none;
}
#${PANEL_ID} .qqnt-toolbox-number-input:focus {
    border-color: var(--brand_standard, var(--brand-primary, #2f6bff));
    background: var(--overlay_hover, var(--fill_light_primary, rgba(127, 127, 127, .18))) !important;
}
#${PANEL_ID} .qqnt-toolbox-number-input:disabled {
    cursor: default;
    opacity: .58;
}
#${PANEL_ID} .qqnt-toolbox-range-controls,
#${PANEL_ID} .qqnt-toolbox-size-control {
    flex: none;
    display: flex;
    align-items: center;
    gap: 5px;
}
#${PANEL_ID} .qqnt-toolbox-range-controls {
    flex-wrap: wrap;
    justify-content: flex-end;
}
#${PANEL_ID} .qqnt-toolbox-item[data-file-size-range-item="true"] {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
}
#${PANEL_ID} .qqnt-toolbox-item[data-file-size-range-item="true"] .qqnt-toolbox-range-controls {
    justify-content: flex-end;
}
#${PANEL_ID} .qqnt-toolbox-size-input,
#${PANEL_ID} .qqnt-toolbox-size-unit {
    height: 28px;
    box-sizing: border-box;
    border: 1px solid var(--border-level-1-color, var(--divider, rgba(127, 127, 127, .22)));
    border-radius: 6px;
    outline: 0;
    color: var(--text-primary, var(--text_primary, var(--text-01, #1f2329)));
    background: var(--fill_light_primary, var(--background-02, rgba(127, 127, 127, .12)));
    font: inherit;
    font-size: 12px;
}
#${PANEL_ID} .qqnt-toolbox-size-input {
    width: 58px;
    padding: 0 6px;
    font-variant-numeric: tabular-nums;
    text-align: center;
    user-select: text;
}
#${PANEL_ID} .qqnt-toolbox-size-unit {
    min-width: 58px;
    padding: 0 4px;
}
#${PANEL_ID} .qqnt-toolbox-size-input:focus,
#${PANEL_ID} .qqnt-toolbox-size-unit:focus {
    border-color: var(--brand_standard, var(--brand-primary, #2f6bff));
}
#${PANEL_ID} .qqnt-toolbox-item[data-invalid="true"] .qqnt-toolbox-size-input,
#${PANEL_ID} .qqnt-toolbox-item[data-invalid="true"] .qqnt-toolbox-size-unit {
    border-color: #e5484d;
}
#${PANEL_ID} .qqnt-toolbox-item[data-invalid="true"] .qqnt-toolbox-item-meta {
    color: #e5484d;
}
#${PANEL_ID} .qqnt-toolbox-size-input:disabled,
#${PANEL_ID} .qqnt-toolbox-size-unit:disabled {
    cursor: default;
    opacity: .58;
}
#${PANEL_ID} .qqnt-toolbox-range-separator {
    color: var(--text-secondary, var(--text-02, #6b7280));
}
#${PANEL_ID} .qqnt-toolbox-shortcut-button {
    flex: none;
    min-width: 96px;
    max-width: 150px;
    height: 30px;
    padding: 0 10px;
    overflow: hidden;
    border: 1px solid var(--border-level-1-color, var(--divider, rgba(127, 127, 127, .22)));
    border-radius: 6px;
    color: var(--text-primary, var(--text_primary, var(--text-01, #1f2329)));
    background: var(--fill_light_primary, var(--background-02, rgba(127, 127, 127, .12)));
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
}
#${PANEL_ID} .qqnt-toolbox-shortcut-button:hover,
#${PANEL_ID} .qqnt-toolbox-shortcut-button[data-capturing="true"] {
    border-color: var(--brand_standard, var(--brand-primary, #2f6bff));
    background: var(--overlay_hover, rgba(127, 127, 127, .18));
}
#${PANEL_ID} .qqnt-toolbox-shortcut-button:disabled {
    cursor: default;
    opacity: .58;
}
.qqnt-toolbox-poke-recall-native-hidden {
    display: none !important;
}
.qqnt-toolbox-fallback-context-menu {
    position: fixed;
    z-index: 2147483646;
    width: max-content !important;
    min-width: 0 !important;
    max-width: none !important;
    height: auto !important;
    min-height: 0 !important;
    padding: 4px !important;
    box-sizing: border-box;
    border: 1px solid var(--border-level-1-color, var(--divider, rgba(127, 127, 127, .18)));
    border-radius: 6px;
    color: var(--text-primary, var(--text-01, #1f2329));
    background: var(--bg_top_light, var(--background-05, var(--background-01, #fff)));
    box-shadow: var(--shadow-bg-middle-primary, 0 8px 24px rgba(0, 0, 0, .18));
}
.qqnt-toolbox-fallback-context-menu .q-context-menu-item {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    width: auto !important;
    min-width: 0 !important;
    max-width: none !important;
    height: 32px !important;
    min-height: 32px !important;
    max-height: 32px !important;
    margin: 0 !important;
    padding: 0 8px !important;
    box-sizing: border-box;
    border-radius: 4px;
    cursor: default;
    font-size: 14px;
    line-height: 32px;
    letter-spacing: 0;
    user-select: none;
}
.qqnt-toolbox-fallback-context-menu .q-context-menu-item:hover {
    background: var(--overlay_hover, var(--background-hover, rgba(127, 127, 127, .12)));
}
.qqnt-toolbox-fallback-context-menu .q-context-menu-item__icon {
    display: flex;
    flex: 0 0 16px;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
}
.qqnt-toolbox-fallback-context-menu .q-context-menu-item__text {
    display: block;
    flex: 0 1 auto;
    min-width: 0;
    line-height: 20px;
    letter-spacing: 0;
    text-align: left;
    white-space: nowrap;
}
#${QR_VIEWER_BUTTON_ID} {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    color: inherit;
    background: transparent;
    cursor: pointer;
}
#${QR_VIEWER_BUTTON_ID}:hover {
    background: var(--overlay_hover, rgba(127, 127, 127, .14));
}
#${QR_VIEWER_BUTTON_ID} svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
}
body.qqnt-toolbox-side-repeat .message .qqnt-toolbox-repeat-slot.plus-one-btn,
body.qqnt-toolbox-side-repeat .ml-item .qqnt-toolbox-repeat-slot.plus-one-btn {
    position: absolute !important;
    right: auto !important;
    bottom: auto !important;
    z-index: 3;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 28px !important;
    min-width: 28px !important;
    max-width: 28px !important;
    height: 28px !important;
    min-height: 28px !important;
    max-height: 28px !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    border: 0 !important;
    border-radius: 50% !important;
    outline: 0 !important;
    background: transparent !important;
    box-shadow: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
    cursor: pointer;
    transform: translateY(-50%) !important;
}
body.qqnt-toolbox-side-repeat .qqnt-toolbox-repeat-slot.plus-one-btn > svg {
    display: block !important;
    flex: none !important;
    width: 26px !important;
    height: 26px !important;
}
body.qqnt-toolbox-side-repeat .message:hover .qqnt-toolbox-repeat-slot.plus-one-btn,
body.qqnt-toolbox-side-repeat .ml-item:hover .qqnt-toolbox-repeat-slot.plus-one-btn {
    visibility: visible !important;
    opacity: 1 !important;
    pointer-events: auto !important;
}
body.qqnt-toolbox-side-repeat .message .plus-one-btn:not(.qqnt-toolbox-repeat-slot),
body.qqnt-toolbox-side-repeat .ml-item .plus-one-btn:not(.qqnt-toolbox-repeat-slot) {
    display: none !important;
}
.chat-record-list .plus-one-btn,
.msg-record-container .plus-one-btn,
.record-msg-panel .plus-one-btn,
body.qqnt-toolbox-search-record .plus-one-btn {
    display: none !important;
}
body.qqnt-toolbox-context-repeat .message .plus-one-btn:not(.qqnt-toolbox-repeat-menu-plus-one),
body.qqnt-toolbox-context-repeat .ml-item .plus-one-btn:not(.qqnt-toolbox-repeat-menu-plus-one),
body.qqnt-toolbox-context-repeat .qqnt-toolbox-repeat-slot {
    display: none !important;
}
.qqnt-toolbox-repeat-menu-plus-one {
    display: block !important;
    width: 16px !important;
    height: 16px !important;
    flex: none !important;
    overflow: visible;
    pointer-events: none !important;
    transform: none !important;
    color: inherit !important;
    --brand_standard: currentColor;
    --brand-primary: currentColor;
}
body.qqnt-toolbox-hide-weather .weather-widget,
body.qqnt-toolbox-hide-classic .window-control-area .narrow-toggler,
body.qqnt-toolbox-hide-update [class*="update-notice"],
body.qqnt-toolbox-hide-update [class*="updateNotice"],
body.qqnt-toolbox-hide-update [class*="upgrade-notice"],
body.qqnt-toolbox-hide-update [class*="upgradeNotice"] {
    display: none !important;
}
body.qqnt-toolbox-remove-vip-color .recent-contact .viewport-list .recent-contact-item .item__content .main-info .text-ellipsis,
body.qqnt-toolbox-remove-vip-color .aio .chat-header .panel-header__title .chat-header__contact-name {
    color: unset !important;
}
.recent-contact-item .q-badge-num.qqnt-toolbox-full-unread-count {
    width: auto !important;
    min-width: 18px !important;
    max-width: none !important;
    padding-right: 5px !important;
    padding-left: 5px !important;
    box-sizing: border-box !important;
    font-variant-numeric: tabular-nums;
}
.recent-contact-item .q-badge-num.qqnt-toolbox-full-unread-count > i {
    width: auto !important;
    min-width: 0 !important;
    max-width: none !important;
    overflow: visible !important;
}
.qqnt-toolbox-hidden {
    display: none !important;
}
.qqnt-toolbox-status-badge {
    position: absolute;
    top: -6px;
    right: -7px;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    opacity: .58;
    user-select: none;
    pointer-events: auto;
    transition: opacity .15s ease, transform .15s ease;
    transform: scale(.92);
}
.qqnt-toolbox-recall-badge {
    color: var(--qqnt-toolbox-recall-color, var(--text-secondary, var(--text-02, #8a8f99)));
}
.qqnt-toolbox-recall-badge::before {
    content: "";
    width: 14px;
    height: 14px;
    background: currentColor;
    -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3C/svg%3E") center / contain no-repeat;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3C/svg%3E") center / contain no-repeat;
}
.qqnt-toolbox-recall-outline {
    position: absolute;
    z-index: 1;
    box-sizing: border-box;
    border: 1.5px solid currentColor;
    color: var(--qqnt-toolbox-recall-color, var(--text-secondary, var(--text-02, #8a8f99)));
    box-shadow: 0 0 7px currentColor;
    opacity: .78;
    user-select: none;
    pointer-events: none;
}
.qqnt-toolbox-noseq-badge {
    color: var(--warning-color, var(--warning-text-color, #d97706));
}
.qqnt-toolbox-noseq-badge::before {
    content: "!";
    display: flex;
    width: 12px;
    height: 12px;
    align-items: center;
    justify-content: center;
    border: 1.5px solid currentColor;
    border-radius: 50%;
    font: 700 9px/12px Arial, sans-serif;
}
.message:hover .qqnt-toolbox-status-badge,
.ml-item:hover .qqnt-toolbox-status-badge,
.qqnt-toolbox-status-badge:hover {
    opacity: 1;
    transform: scale(1);
}
[data-qqnt-toolbox-status-anchor="true"] {
    position: relative !important;
}
[data-qqnt-toolbox-repeat-anchor="true"] {
    position: relative !important;
}
`;
        document.head.appendChild(style);
    }

    async function injectSettingsStyle() {
        let link = document.getElementById(SETTINGS_STYLE_ID);
        if (!link) {
            link = document.createElement('link');
            link.id = SETTINGS_STYLE_ID;
            link.rel = 'stylesheet';
            link.href = new URL('./settings.css', import.meta.url).href;
            document.head.appendChild(link);
        }
        if (link.sheet) {
            return;
        }
        await new Promise(resolve => {
            const done = () => resolve();
            link.addEventListener('load', done, { once: true });
            link.addEventListener('error', done, { once: true });
            setTimeout(done, 1000);
        });
    }

    function createElement(tagName, className, textContent) {
        const element = document.createElement(tagName);
        if (className) {
            element.className = className;
        }
        if (textContent !== undefined) {
            element.textContent = textContent;
        }
        return element;
    }

    function parseShortcut(value) {
        const parts = String(value || DEFAULT_CONFIG.floatingPanel.shortcut)
            .split('+')
            .map(part => part.trim())
            .filter(Boolean);
        const code = parts.pop() || DEFAULT_CONFIG.floatingPanel.shortcut;
        return {
            code,
            ctrl: parts.includes('Ctrl'),
            shift: parts.includes('Shift'),
            alt: parts.includes('Alt'),
            meta: parts.includes('Meta')
        };
    }

    function shortcutFromEvent(event) {
        const code = String(event.code || '');
        if (!code || code === 'Unidentified') {
            return '';
        }
        const parts = [];
        if (event.ctrlKey && !code.startsWith('Control')) {
            parts.push('Ctrl');
        }
        if (event.shiftKey && !code.startsWith('Shift')) {
            parts.push('Shift');
        }
        if (event.altKey && !code.startsWith('Alt')) {
            parts.push('Alt');
        }
        if (event.metaKey && !code.startsWith('Meta')) {
            parts.push('Meta');
        }
        parts.push(code);
        return parts.join('+');
    }

    function isModifierCode(code) {
        return /^(Control|Shift|Alt|Meta)(Left|Right)$/.test(String(code || ''));
    }

    function formatShortcut(value) {
        const shortcut = parseShortcut(value);
        const labels = {
            ControlLeft: '左 Ctrl',
            ControlRight: '右 Ctrl',
            ShiftLeft: '左 Shift',
            ShiftRight: '右 Shift',
            AltLeft: '左 Alt',
            AltRight: '右 Alt',
            MetaLeft: '左 Win',
            MetaRight: '右 Win',
            Space: '空格',
            Enter: 'Enter',
            Escape: 'Esc',
            Tab: 'Tab',
            Backspace: 'Backspace',
            Delete: 'Delete',
            Insert: 'Insert',
            Home: 'Home',
            End: 'End',
            PageUp: 'PageUp',
            PageDown: 'PageDown',
            ArrowUp: '↑',
            ArrowDown: '↓',
            ArrowLeft: '←',
            ArrowRight: '→'
        };
        let codeLabel = labels[shortcut.code] || shortcut.code;
        if (/^Key[A-Z]$/.test(shortcut.code)) {
            codeLabel = shortcut.code.slice(3);
        } else if (/^Digit\d$/.test(shortcut.code)) {
            codeLabel = shortcut.code.slice(5);
        }
        return [
            shortcut.ctrl && 'Ctrl',
            shortcut.shift && 'Shift',
            shortcut.alt && 'Alt',
            shortcut.meta && 'Win',
            codeLabel
        ].filter(Boolean).join(' + ');
    }

    function matchesShortcut(event, value) {
        const shortcut = parseShortcut(value);
        if (event.code !== shortcut.code) {
            return false;
        }
        return (shortcut.code.startsWith('Control') || event.ctrlKey === shortcut.ctrl) &&
            (shortcut.code.startsWith('Shift') || event.shiftKey === shortcut.shift) &&
            (shortcut.code.startsWith('Alt') || event.altKey === shortcut.alt) &&
            (shortcut.code.startsWith('Meta') || event.metaKey === shortcut.meta);
    }

    function applyItemOptions(item, options = {}) {
        if (options.requires) {
            const requirements = Array.isArray(options.requires) ? options.requires : [options.requires];
            item.dataset.requires = requirements.join('|');
        }
        if (options.inverted) {
            item.dataset.inverted = 'true';
        }
        const childLevel = Number(options.childLevel) || (options.child ? 1 : 0);
        if (childLevel > 0) {
            item.dataset.child = 'true';
            item.dataset.childLevel = String(childLevel);
        }
    }

    function createSwitchItem(name, meta, configPath, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.configPath = configPath;
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const switchButton = createElement('button', 'qqnt-toolbox-switch');
        switchButton.type = 'button';
        switchButton.dataset.configPath = configPath;
        switchButton.setAttribute('role', 'switch');
        switchButton.setAttribute('aria-label', name);
        item.append(itemMain, switchButton);
        return item;
    }

    function createSwatchItem(name, meta, configPath, choices, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.configPath = configPath;
        item.dataset.swatchItem = 'true';
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const control = createElement('div', 'qqnt-toolbox-swatches');
        control.setAttribute('role', 'radiogroup');
        control.setAttribute('aria-label', name);
        for (const choice of Array.isArray(choices) ? choices : []) {
            const button = createElement('button', 'qqnt-toolbox-swatch');
            button.type = 'button';
            button.dataset.configPath = configPath;
            button.dataset.value = String(choice.value);
            button.setAttribute('role', 'radio');
            button.setAttribute('aria-label', choice.label);
            button.title = choice.label;
            button.append(createElement('span', 'qqnt-toolbox-swatch-sample'));
            control.append(button);
        }
        item.append(itemMain, control);
        return item;
    }

    function createChoiceItem(name, meta, configPath, choices, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.configPath = configPath;
        item.dataset.choiceItem = 'true';
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const control = createElement('div', 'qqnt-toolbox-choices');
        control.setAttribute('role', 'radiogroup');
        control.setAttribute('aria-label', name);
        for (const choice of Array.isArray(choices) ? choices : []) {
            const button = createElement('button', 'qqnt-toolbox-choice', choice.label);
            button.type = 'button';
            button.dataset.configPath = configPath;
            button.dataset.value = String(choice.value);
            button.setAttribute('role', 'radio');
            control.append(button);
        }
        item.append(itemMain, control);
        return item;
    }

    function createPasswordItem(name, meta, configPath, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.configPath = configPath;
        item.dataset.passwordItem = 'true';
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const input = createElement('input', 'qqnt-toolbox-password-input');
        input.type = 'password';
        input.autocomplete = 'off';
        input.maxLength = Number(options.maxLength) || 128;
        input.dataset.configPath = configPath;
        input.setAttribute('aria-label', name);
        item.append(itemMain, input);
        return item;
    }

    function createTextItem(name, meta, configPath, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.configPath = configPath;
        item.dataset.textItem = 'true';
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const input = createElement('input', 'qqnt-toolbox-text-input');
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.maxLength = Number(options.maxLength) || 128;
        input.dataset.configPath = configPath;
        input.setAttribute('aria-label', name);
        item.append(itemMain, input);
        return item;
    }

    function createNumberItem(name, meta, configPath, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.configPath = configPath;
        item.dataset.numberItem = 'true';
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const control = createElement('div', 'qqnt-toolbox-number-control');
        const input = createElement('input', 'qqnt-toolbox-number-input');
        input.type = 'text';
        input.inputMode = 'numeric';
        input.pattern = '[0-9]*';
        input.maxLength = String(options.maxLength ?? 4);
        input.min = String(options.min ?? 1);
        input.max = String(options.max ?? 99);
        input.step = String(options.step ?? 1);
        input.dataset.configPath = configPath;
        input.setAttribute('aria-label', name);
        control.append(input);
        if (options.suffix) {
            control.append(createElement('span', 'qqnt-toolbox-number-suffix', options.suffix));
        }
        item.append(itemMain, control);
        return item;
    }

    function createCompositeInput(valueRole, unitRole, units, options = {}) {
        const control = createElement('div', 'qqnt-toolbox-size-control');
        const input = createElement('input', 'qqnt-toolbox-size-input');
        input.type = 'text';
        input.inputMode = options.integer ? 'numeric' : 'decimal';
        input.maxLength = String(options.maxLength || 12);
        input.dataset.valueRole = valueRole;
        input.setAttribute('aria-label', options.label || valueRole);
        const select = createElement('select', 'qqnt-toolbox-size-unit');
        select.dataset.unitRole = unitRole;
        select.setAttribute('aria-label', `${options.label || valueRole}单位`);
        for (const unit of units) {
            const option = createElement('option', '', options.labels?.[unit] || unit);
            option.value = unit;
            select.append(option);
        }
        control.append(input, select);
        return control;
    }

    function createFileSizeRangeItem() {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.fileSizeRangeItem = 'true';
        applyItemOptions(item, { requires: 'receivedFileAutoDownload.enabled' });
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(
            createElement('div', 'qqnt-toolbox-item-name', text('文件大小范围')),
            createElement('div', 'qqnt-toolbox-item-meta', text('闭区间，默认 0.5 KB ～ 600 MB'))
        );
        const controls = createElement('div', 'qqnt-toolbox-range-controls');
        controls.append(
            createCompositeInput('file-min-value', 'file-min-unit', ['B', 'KB', 'MB', 'GB'], {
                label: text('文件下限')
            }),
            createElement('span', 'qqnt-toolbox-range-separator', '—'),
            createCompositeInput('file-max-value', 'file-max-unit', ['B', 'KB', 'MB', 'GB'], {
                label: text('文件上限')
            })
        );
        item.append(itemMain, controls);
        return item;
    }

    function createStagingWindowItem() {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.stagingWindowItem = 'true';
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(
            createElement('div', 'qqnt-toolbox-item-name', text('防撤回保护窗口')),
            createElement('div', 'qqnt-toolbox-item-meta', text('消息、图片和文件共用，范围 5 分钟～30 天'))
        );
        item.append(itemMain, createCompositeInput(
            'staging-window-value',
            'staging-window-unit',
            ['MINUTE', 'HOUR', 'DAY'],
            {
                integer: true,
                label: text('保护窗口'),
                labels: { MINUTE: text('分钟'), HOUR: text('小时'), DAY: text('天') }
            }
        ));
        return item;
    }

    function createStagingCapacityItem() {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.stagingCapacityItem = 'true';
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(
            createElement('div', 'qqnt-toolbox-item-name', text('暂存总容量')),
            createElement('div', 'qqnt-toolbox-item-meta', text('每账号默认 5 GB；满额暂停，不淘汰保护期内资产'))
        );
        item.append(itemMain, createCompositeInput(
            'staging-capacity-value',
            'staging-capacity-unit',
            ['MB', 'GB'],
            { label: text('暂存总容量') }
        ));
        return item;
    }

    function createAntiRecallStatusItem() {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.antiRecallStatusItem = 'true';
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(
            createElement('div', 'qqnt-toolbox-item-name', text('后台与暂存状态')),
            createElement('div', 'qqnt-toolbox-item-meta', text('正在读取'))
        );
        item.append(itemMain);
        return item;
    }

    function createShortcutItem(name, meta, configPath, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.configPath = configPath;
        item.dataset.shortcutItem = 'true';
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const button = createElement('button', 'qqnt-toolbox-shortcut-button');
        button.type = 'button';
        button.dataset.configPath = configPath;
        button.setAttribute('aria-label', name);
        item.append(itemMain, button);
        return item;
    }

    function createActionItem(name, meta, action, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.action = action;
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const button = createElement('button', 'qqnt-toolbox-action', options.label || text('\u6253\u5f00'));
        button.type = 'button';
        button.dataset.action = action;
        if (options.updateRole) {
            item.dataset.updateRole = options.updateRole;
        }
        if (options.danger) {
            button.dataset.danger = 'true';
        }
        item.append(itemMain, button);
        return item;
    }

    function createAutoReactionEmojiItem() {
        const item = createActionItem(
            text('回应表情'),
            text('尚未选择表情'),
            'editAutoReactionEmojis',
            {
                label: text('选择'),
                requires: 'entertainment.autoReaction.enabled',
                child: true
            }
        );
        item.dataset.autoReactionSummary = 'true';
        return item;
    }

    function createLocalStickerManagerItem() {
        const item = createActionItem(
            text('管理本地贴纸'),
            text('贴纸目录、面板显示与 Telegram 下载'),
            'manageLocalStickers',
            {
                label: text('管理'),
                requires: 'localStickers.enabled',
                child: true
            }
        );
        item.dataset.localStickerPathSummary = 'true';
        return item;
    }

    function createMessageImageDirectoryItem() {
        const item = createActionItem(
            text('保存位置'),
            text('data\\qqnt_toolbox\\message-images'),
            'chooseMessageImageDirectory',
            {
                label: text('选择'),
                requires: 'messageTweaks.messageToImage',
                child: true
            }
        );
        item.dataset.messageImageDirectorySummary = 'true';
        return item;
    }

    function createMessageImageManagerItem() {
        return createActionItem(
            text('消息图片管理'),
            text('分类、排序与管理已保存图片'),
            'manageMessageImages',
            {
                label: text('管理'),
                requires: 'messageTweaks.messageToImage',
                child: true
            }
        );
    }

    function createOnlineVoiceSourceManagerItem() {
        return createActionItem(
            text('在线音源'),
            text('导入和管理 LXMusic、CeruMusic、QT 与 MusicFree 音源'),
            'manageOnlineVoiceSources',
            {
                label: text('管理'),
                requires: 'voiceMessage.enabled',
                child: true
            }
        );
    }

    function createColorPairItem(name, meta, lightPath, darkPath, options = {}) {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.colorItem = 'true';
        applyItemOptions(item, options);
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', name));
        if (meta) {
            itemMain.append(createElement('div', 'qqnt-toolbox-item-meta', meta));
        }
        const controls = createElement('div', 'qqnt-toolbox-color-pair');
        const lightInput = createElement('input', 'qqnt-toolbox-color-input');
        lightInput.type = 'color';
        lightInput.dataset.configPath = lightPath;
        lightInput.title = text('亮色主题');
        const darkInput = createElement('input', 'qqnt-toolbox-color-input');
        darkInput.type = 'color';
        darkInput.dataset.configPath = darkPath;
        darkInput.title = text('暗色主题');
        controls.append(lightInput, darkInput);
        item.append(itemMain, controls);
        return item;
    }

    function createSection(groupId, title, items) {
        const section = createElement('div', 'qqnt-toolbox-section');
        section.dataset.groupId = groupId;
        const header = createElement('button', 'qqnt-toolbox-section-header');
        header.type = 'button';
        header.dataset.groupId = groupId;
        header.setAttribute('aria-controls', `${PANEL_ID}-${groupId}`);
        header.append(
            createElement('span', 'qqnt-toolbox-section-title', title),
            createElement('span', 'qqnt-toolbox-section-icon')
        );
        const content = createElement('div', 'qqnt-toolbox-section-content');
        content.id = `${PANEL_ID}-${groupId}`;
        content.append(...items);
        section.append(header, content);
        return section;
    }

    function createCategoryTitle(title) {
        return createElement('div', 'qqnt-toolbox-category-title', title);
    }

    function normalizeColorHex(value, fallback = '#ff6666') {
        const textValue = String(value || '').trim();
        return /^#[0-9a-f]{6}$/i.test(textValue) ? textValue : fallback;
    }

    function updateGroupUi(panel = document.getElementById(PANEL_ID)) {
        if (!panel) {
            return;
        }
        panel.querySelectorAll('.qqnt-toolbox-section[data-group-id]').forEach(section => {
            const groupId = section.dataset.groupId;
            const expanded = isPanelGroupExpanded(groupId);
            section.dataset.collapsed = String(!expanded);
            const header = section.querySelector('.qqnt-toolbox-section-header');
            const content = section.querySelector('.qqnt-toolbox-section-content');
            header?.setAttribute('aria-expanded', String(expanded));
            if (content) {
                content.hidden = !expanded;
            }
        });
    }

    function createSimplifyPlaceholder() {
        const item = createElement('div', 'qqnt-toolbox-item');
        item.dataset.disabled = 'true';
        const itemMain = createElement('div', 'qqnt-toolbox-item-main');
        itemMain.append(createElement('div', 'qqnt-toolbox-item-name', text('\u7b49\u5f85\u8bfb\u53d6\u680f\u76ee')));
        item.appendChild(itemMain);
        return item;
    }

    function createSimplifyItems(configPath, items, includePlaceholder = true) {
        if (!Array.isArray(items) || !items.length) {
            return includePlaceholder ? [createSimplifyPlaceholder()] : [];
        }
        return items.map((item, index) => createSwitchItem(
            normalizeText(item?.name) || normalizeText(item?.id) || text('\u672a\u77e5\u680f\u76ee'),
            '',
            `${configPath}.${index}.enabled`
        ));
    }

    function renderSimplifySections(panel = document.getElementById(PANEL_ID)) {
        if (!panel) {
            return;
        }
        const sidebarItems = [
            ...createSimplifyItems('sideBar.top', currentConfig.sideBar?.top, false),
            ...createSimplifyItems('sideBar.bottom', currentConfig.sideBar?.bottom, false)
        ];
        if (!sidebarItems.length) {
            sidebarItems.push(createSimplifyPlaceholder());
        }
        const contents = {
            simplifySidebar: sidebarItems,
            simplifyTop: createSimplifyItems('topFuncBar', currentConfig.topFuncBar),
            simplifyChat: createSimplifyItems('chatFuncBar', currentConfig.chatFuncBar)
        };
        for (const [groupId, items] of Object.entries(contents)) {
            panel.querySelector(`.qqnt-toolbox-section[data-group-id="${groupId}"] .qqnt-toolbox-section-content`)
                ?.replaceChildren(...items);
        }
    }

    function getConfigRoots() {
        return [document.getElementById(PANEL_ID), document.getElementById(SETTINGS_ID)].filter(Boolean);
    }

    function refreshConfigViews() {
        for (const root of getConfigRoots()) {
            renderSimplifySections(root);
            updateConfigUi(root);
        }
        fakeForwardEditor?.sync();
        messagePacketEditor?.sync();
        localStickerController?.sync();
        syncWindowShakeToolbarEntry();
        const panel = document.getElementById(PANEL_ID);
        if (panel && !panel.hidden && !isConfigEnabled('floatingPanel.enabled')) {
            setVisible(panel, false);
        }
    }

    function createPanel(options = {}) {
        const settingsMode = options.settings === true;
        const rootId = settingsMode ? SETTINGS_ID : PANEL_ID;
        let panel = document.getElementById(rootId);
        if (panel) {
            renderSimplifySections(panel);
            updateConfigUi(panel);
            return panel;
        }
        injectStyle();

        panel = document.createElement('div');
        panel.id = rootId;
        panel.hidden = !settingsMode;
        if (settingsMode) {
            panel.className = 'qqnt-toolbox-settings-root';
        }

        const titlebar = createElement('div', 'qqnt-toolbox-titlebar');
        titlebar.append(
            createElement('div', 'qqnt-toolbox-title', 'QQNT Toolbox')
        );
        const close = createElement('button', 'qqnt-toolbox-close', '\u00d7');
        close.type = 'button';
        close.setAttribute('aria-label', text('\u5173\u95ed'));
        titlebar.append(close);

        const body = createElement('div', 'qqnt-toolbox-body qqnt-toolbox-scrollable');
        body.append(
            createCategoryTitle(text('功能')),
            createSection('interface', text('界面调整'), [
                createSwitchItem(text('TG 样式媒体预览'), text('使用独立全屏窗口查看图片和视频'), 'interfaceTweaks.inlineMediaViewer'),
                createSwatchItem(text('媒体预览背景'), text('选择全屏预览背景颜色'), 'interfaceTweaks.inlineMediaBackground', [
                    { value: 'transparent', label: text('透明') },
                    { value: 'white', label: text('白色') },
                    { value: 'semi', label: text('半透明') },
                    { value: 'black', label: text('黑色') }
                ], {
                    requires: 'interfaceTweaks.inlineMediaViewer',
                    child: true
                }),
                createSwitchItem(text('以图片方式打开表情'), text('点击商城表情时按图片打开'), 'interfaceTweaks.openEmojiAsImage'),
                createSwitchItem(text('单击查看媒体'), text('单击消息中的图片或视频即可打开'), 'interfaceTweaks.singleClickMediaViewer'),
                createSwitchItem(text('显示完整未读数'), text('消息列表未读数不再以 99+ 封顶'), 'interfaceTweaks.showFullUnreadCount'),
                createSwitchItem(text('自定义菜单排序'), text('分别调整消息、头像与会话列表右键菜单'), 'interfaceTweaks.contextMenuOrder.enabled'),
                createActionItem(text('菜单管理'), '', 'editContextMenuOrder', {
                    label: text('编辑'),
                    requires: 'interfaceTweaks.contextMenuOrder.enabled',
                    child: true
                }),
                createSwitchItem(text('图片查看器优化'), text('仅优化 QQ 原生查看器：点击空白关闭、拖动窗口'), 'interfaceTweaks.imageViewerOptimization'),
                createSwitchItem(text('二维码主动识别'), text('在消息与媒体查看器中按需点击识别，不影响 QQ 自带识别'), 'interfaceTweaks.activeQrScan'),
                createSwitchItem(text('单窗口媒体预览'), text('打开新媒体时关闭旧预览窗口'), 'interfaceTweaks.singleMediaViewer'),
                createSwitchItem(text('单窗口预览合并转发'), text('根记录相互替换，内层记录关闭时返回上一级'), 'interfaceTweaks.singleForwardViewer'),
                createSwitchItem(text('群聊隔离'), text('不同群分别保留窗口，同群新记录替换旧记录'), 'interfaceTweaks.singleForwardGroupIsolation', {
                    requires: 'interfaceTweaks.singleForwardViewer',
                    child: true
                }),
                createSwitchItem(text('保持聊天页浏览位置'), text('右键菜单或切换窗口后保持当前消息浏览位置'), 'interfaceTweaks.preserveChatScrollPosition'),
                createSwitchItem(text('屏蔽窗口抖动'), text('保留窗口抖动消息，仅阻止窗口移动'), 'interfaceTweaks.blockWindowShake'),
                createSwitchItem(text('侧键返回主列表'), text('鼠标侧键返回会话列表'), 'interfaceTweaks.goBackMainList'),
                createSwitchItem(text('阻止消息窗口拖拽操作'), text('减少误选和误拖'), 'interfaceTweaks.preventMessageDrag'),
                createSwitchItem(text('阻止消息列表拖拽'), text('防止拖出独立聊天窗口'), 'interfaceTweaks.preventRecentContactDrag'),
                createSwitchItem(text('禁止输入栏悬停展开'), text('表情、截图与文件仅点击打开'), 'interfaceTweaks.preventChatToolbarHoverExpand'),
                createSwitchItem(text('禁止悬停显示资料卡'), text('用户与群资料卡'), 'interfaceTweaks.preventProfileCardHover'),
                createSwitchItem(text('删除消息气泡装扮'), '', 'interfaceTweaks.deleteBubbleSkin'),
                createSwitchItem(text('隐藏天气按钮'), '', 'interfaceTweaks.hiddenWeatherBtn'),
                createSwitchItem(text('隐藏经典模式切换按钮'), '', 'interfaceTweaks.hiddenClassicBtn'),
                createSwitchItem(text('隐藏帮助按钮'), '', 'interfaceTweaks.hiddenHelpBtn'),
                createSwitchItem(text('隐藏锁定按钮'), '', 'interfaceTweaks.hiddenLockBtn'),
                createSwitchItem(text('隐藏退出账号按钮'), '', 'interfaceTweaks.hiddenLogoutBtn'),
                createSwitchItem(text('隐藏检查更新按钮和更新通知'), '', 'interfaceTweaks.hiddenUpdateBtnAndNotice'),
                createSwitchItem(text('隐藏 VIP 彩色昵称'), '', 'interfaceTweaks.removeVipColor')
            ]),
            createSection('localStickers', text('本地贴纸'), [
                createSwitchItem(text('启用本地贴纸面板'), text('使用本地目录中的图片作为贴纸'), 'localStickers.enabled'),
                createChoiceItem(text('入口方式'), text('原表情右键、替换原入口或显示独立按钮'), 'localStickers.entryMode', [
                    { value: 'contextmenu', label: text('右键') },
                    { value: 'replace', label: text('替换') },
                    { value: 'separate', label: text('独立') }
                ], {
                    requires: 'localStickers.enabled',
                    child: true
                }),
                createSwitchItem(text('入口移动到左侧'), text('仅作用于独立入口'), 'localStickers.iconOnLeft', {
                    requires: 'localStickers.enabled',
                    child: true
                }),
                createLocalStickerManagerItem()
            ]),
            createSection('messages', text('消息相关'), [
                createSwitchItem(text('文件发送修复'), 'Failed / NoSeq', 'fileRetryFixer.enabled'),
                createSwitchItem(text('自动删除失败消息'), text('重试成功后删除原失败条目'), 'fileRetryFixer.deleteFailedMessage', {
                    requires: 'fileRetryFixer.enabled',
                    child: true
                }),
                createSwitchItem(text('图片'), text('随机重写 PNG'), 'fileRetryFixer.image', {
                    requires: 'fileRetryFixer.enabled',
                    child: true
                }),
                createSwitchItem(text('视频'), text('无损重封装'), 'fileRetryFixer.video', {
                    requires: 'fileRetryFixer.enabled',
                    child: true
                }),
                createSwitchItem(text('音频'), text('无损重封装'), 'fileRetryFixer.audio', {
                    requires: 'fileRetryFixer.enabled',
                    child: true
                }),
                createSwitchItem(text('其他文件'), text('发送加密 ZIP'), 'fileRetryFixer.otherFiles', {
                    requires: 'fileRetryFixer.enabled',
                    child: true
                }),
                createPasswordItem(text('压缩密码'), 'AES-256', 'fileRetryFixer.archivePassword', {
                    requires: ['fileRetryFixer.enabled', 'fileRetryFixer.otherFiles'],
                    childLevel: 2
                }),
                createSwitchItem(text('自定义图片外显'), text('修改图片与表情的外显文字'), 'messageTweaks.customImageSummaryEnabled'),
                createTextItem(text('外显文字'), text('留空时不修改'), 'messageTweaks.customImageSummary', {
                    requires: 'messageTweaks.customImageSummaryEnabled',
                    child: true
                }),
                createSwitchItem(text('提示 NoSeq 消息'), text('标记可能未成功发送的消息'), 'messageTweaks.promptNoSeq'),
                createSwitchItem(
                    text('消息转图片'),
                    text('右键转换单条消息，QQ 原生多选可批量转换'),
                    'messageTweaks.messageToImage'
                ),
                createMessageImageManagerItem(),
                createMessageImageDirectoryItem(),
                createTextItem(
                    text('命名格式'),
                    text('支持 {source} 及发送者、群聊、时间占位符'),
                    'messageTweaks.messageToImageFileNamePattern',
                    {
                        requires: 'messageTweaks.messageToImage',
                        child: true,
                        maxLength: 128
                    }
                ),
                createSwitchItem(
                    text('自动复制到剪贴板'),
                    text('保存成功后复制生成的图片'),
                    'messageTweaks.messageToImageAutoCopy',
                    {
                        requires: 'messageTweaks.messageToImage',
                        child: true
                    }
                ),
                createSwitchItem(
                    text('包含聊天背景'),
                    text('导出时保留当前会话背景'),
                    'messageTweaks.messageToImageIncludeBackground',
                    {
                        requires: 'messageTweaks.messageToImage',
                        child: true
                    }
                ),
                createSwitchItem(
                    text('包含背景留白'),
                    text('保留消息外侧的完整会话宽度'),
                    'messageTweaks.messageToImageIncludeBackgroundWhitespace',
                    {
                        requires: [
                            'messageTweaks.messageToImage',
                            'messageTweaks.messageToImageIncludeBackground'
                        ],
                        childLevel: 2
                    }
                ),
                createSwitchItem(
                    text('仅包含消息'),
                    text('不保留精华标记与表情回应'),
                    'messageTweaks.messageToImageOnlyMessage',
                    {
                        requires: 'messageTweaks.messageToImage',
                        child: true
                    }
                ),
                createSwitchItem(text('语音消息'), text('拖拽发送与语音库'), 'voiceMessage.enabled'),
                createSwitchItem(text('切换聊天继续播放'), text('切换或关闭聊天页时保持播放与进度'), 'voiceMessage.keepPlayingAcrossChats', {
                    requires: 'voiceMessage.enabled',
                    child: true
                }),
                createOnlineVoiceSourceManagerItem(),
                createSwitchItem(text('右键保存语音'), text('在语音消息右键菜单中显示“保存”'), 'voiceMessage.saveInContextMenu', {
                    requires: 'voiceMessage.enabled',
                    child: true
                }),
                createSwitchItem(text('右键转发语音'), text('在语音消息右键菜单中显示“转发”'), 'voiceMessage.forwardInContextMenu', {
                    requires: 'voiceMessage.enabled',
                    child: true
                }),
                createSwitchItem(text('修改语音时长'), text('仅改变发送后的显示时长'), 'voiceMessage.fakeDurationEnabled', {
                    requires: 'voiceMessage.enabled',
                    child: true
                }),
                createNumberItem(text('显示时长'), text('范围 1–300 秒'), 'voiceMessage.fakeDurationSeconds', {
                    requires: ['voiceMessage.enabled', 'voiceMessage.fakeDurationEnabled'],
                    childLevel: 2,
                    min: 1,
                    max: 300,
                    maxLength: 3,
                    suffix: text('秒')
                }),
                createSwitchItem(text('复读'), text('消息尾部 +1 与右键复读'), 'repeatMessage.enabled'),
                createSwitchItem(text('双击复读'), text('避免误触'), 'repeatMessage.doubleClick', {
                    requires: 'repeatMessage.enabled',
                    child: true
                }),
                createSwitchItem(text('右键菜单'), text('开启后入口改到右键'), 'repeatMessage.showInContextMenu', {
                    requires: 'repeatMessage.enabled',
                    child: true
                }),
                createSwitchItem(text('移除回复 @'), text('移除回复消息时的 @ 标记'), 'messageTweaks.removeReplyAt'),
                createSwitchItem(text('伪造合并转发'), text('在当前会话创建自定义聊天记录'), 'fakeForward.enabled'),
                createSwitchItem(text('消息工具'), text('发送元素、Ark、XML、文本并拉取原始消息'), 'messageTweaks.sendArkMessage')
            ]),
            createSection('preventRecall', text('阻止撤回'), [
                createSwitchItem(text('启用消息防撤回'), text('将撤回灰条替换回原消息'), 'preventRecall.enabled'),
                createChoiceItem(text('撤回标记'), text('选择保留消息的提示样式'), 'preventRecall.markerStyle', [
                    { value: 'badge', label: text('图标') },
                    { value: 'outline', label: text('描边') }
                ], {
                    requires: 'preventRecall.enabled',
                    child: true
                }),
                createSwitchItem(text('拦截自己的撤回操作'), text('本人发起的撤回也将被拦截'), 'preventRecall.preventSelfMsg', {
                    requires: 'preventRecall.enabled'
                }),
                createChoiceItem(text('防撤回范围'), text('按好友和群控制是否生效'), 'preventRecall.filterMode', [
                    { value: 'all', label: text('全部') },
                    { value: 'blacklist', label: text('黑名单') },
                    { value: 'whitelist', label: text('白名单') }
                ], {
                    requires: 'preventRecall.enabled'
                }),
                createActionItem(text('名单管理'), text('从好友和群列表中选择'), 'manageRecallFilterPeers', {
                    label: text('管理'),
                    requires: 'preventRecall.enabled',
                    child: true
                }),
                createSwitchItem(text('持久化保存'), text('按当前账号保存撤回记录'), 'preventRecall.persistedFiles', {
                    requires: 'preventRecall.enabled'
                }),
                createSwitchItem(text('重定向图片储存路径'), text('按当前账号保存被撤回图片'), 'preventRecall.redirectPicPath', {
                    requires: 'preventRecall.enabled'
                }),
                createActionItem(text('查看重定向图片'), text('打开重定向图片储存路径'), 'openRecallImageDir', {
                    label: text('打开'),
                    child: true
                }),
                createSwitchItem(text('自定义颜色'), text('图标与描边共用浅色、深色主题颜色'), 'preventRecall.customColor', {
                    requires: 'preventRecall.enabled'
                }),
                createColorPairItem(text('撤回提示颜色'), text('依次为浅色与深色主题'), 'preventRecall.customTextColor.light', 'preventRecall.customTextColor.dark', {
                    requires: 'preventRecall.customColor',
                    child: true
                }),
                createActionItem(text('查看撤回消息'), text('查看当前账号的撤回数据'), 'viewRecallMessages', {
                    label: text('查看')
                }),
                createActionItem(text('清理撤回缓存'), text('清理当前账号的消息记录、图片、文件和暂存数据'), 'clearRecallCache', {
                    label: text('清理'),
                    danger: true
                }),
                createStagingWindowItem(),
                createStagingCapacityItem(),
                createSwitchItem(
                    text('接电关盖继续运行'),
                    text('macOS 首次开启需要管理员授权；关闭、退出或卸载时恢复系统设置'),
                    'antiRecallPreservation.closedLidEnabled'
                ),
                createActionItem(
                    text('卸载关盖 helper'),
                    text('停止关盖模式并移除系统 helper，恢复安装前设置'),
                    'uninstallClosedLidHelper',
                    { label: text('卸载'), danger: true }
                ),
                createSwitchItem(
                    text('群文件防撤回下载'),
                    text('仅处理实时收到的白名单群普通文件'),
                    'receivedFileAutoDownload.enabled'
                ),
                createActionItem(
                    text('群白名单'),
                    text('未选择群时不会下载'),
                    'manageAutoDownloadGroups',
                    {
                        label: text('管理'),
                        requires: 'receivedFileAutoDownload.enabled'
                    }
                ),
                createFileSizeRangeItem(),
                createActionItem(
                    text('打开防撤回归档'),
                    text('撤回后的图片和文件一直保留到手动清理'),
                    'openRecallDir',
                    { label: text('打开') }
                ),
                createAntiRecallStatusItem()
            ]),
            createSection('entertainment', text('娱乐互动'), [
                createSwitchItem(text('移除表情回应限制'), text('补全回应窗口中被隐藏的 emoji'), 'messageTweaks.removeReactionLimit'),
                createSwitchItem(text('回应后不关闭回应窗口'), text('便于连续添加或取消回应'), 'messageTweaks.keepReactionPanelOpen'),
                createSwitchItem(text('自动回应表情'), text('按所选条件自动回应群消息'), 'entertainment.autoReaction.enabled'),
                createAutoReactionEmojiItem(),
                createSwitchItem(text('@ 自己'), text('消息提到自己时回应'), 'entertainment.autoReaction.mentionSelf', {
                    requires: 'entertainment.autoReaction.enabled',
                    child: true
                }),
                createSwitchItem(text('回复自己'), text('消息回复自己时回应'), 'entertainment.autoReaction.replySelf', {
                    requires: 'entertainment.autoReaction.enabled',
                    child: true
                }),
                createSwitchItem(text('排除 @ 全体成员'), text('含 @ 全体成员的消息不回应'), 'entertainment.autoReaction.excludeAtAll', {
                    requires: 'entertainment.autoReaction.enabled',
                    child: true
                }),
                createSwitchItem(text('自己的每条消息'), text('回应自己发送的每一条群消息'), 'entertainment.autoReaction.selfMessages', {
                    requires: 'entertainment.autoReaction.enabled',
                    child: true
                }),
                createSwitchItem(text('发送窗口抖动'), text('在好友私聊输入栏显示发送按钮'), 'entertainment.sendWindowShake'),
                createSwitchItem(text('自动回戳'), text('按所选条件自动戳发送者'), 'entertainment.autoPokeBack'),
                createSwitchItem(text('被戳时回戳'), text('收到别人对自己的戳戳时戳回'), 'entertainment.autoPokeBackTriggers.poked', {
                    requires: 'entertainment.autoPokeBack',
                    child: true
                }),
                createSwitchItem(text('被 @ 时回戳'), text('群消息提到自己时戳发送者'), 'entertainment.autoPokeBackTriggers.mentionSelf', {
                    requires: 'entertainment.autoPokeBack',
                    child: true
                }),
                createSwitchItem(text('被回复时回戳'), text('消息回复自己时戳发送者'), 'entertainment.autoPokeBackTriggers.replySelf', {
                    requires: 'entertainment.autoPokeBack',
                    child: true
                }),
                createSwitchItem(text('排除 @ 全体成员'), text('含 @ 全体成员的消息不回戳'), 'entertainment.autoPokeBackTriggers.excludeAtAll', {
                    requires: 'entertainment.autoPokeBack',
                    child: true
                }),
                createNumberItem(text('回戳阈值'), text('0 为无限制'), 'entertainment.autoPokeBackLimit', {
                    min: 0,
                    max: 9999,
                    maxLength: 4,
                    suffix: text('次'),
                    requires: 'entertainment.autoPokeBack',
                    child: true
                }),
                createSwitchItem(text('双击头像戳戳'), text('替代双击头像打开私聊'), 'entertainment.doubleClickAvatarPoke'),
                createSwitchItem(text('右键头像戳戳'), text('控制头像右键菜单中的戳一戳入口'), 'entertainment.rightClickAvatarPoke')
            ]),
            createCategoryTitle(text('精简')),
            createSection('simplifySidebar', text('侧边栏'), []),
            createSection('simplifyTop', text('顶部功能栏'), []),
            createSection('simplifyChat', text('聊天功能栏'), []),
            createCategoryTitle(text('其他')),
            createSection('network', text('网络'), [
                createTextItem(text('代理地址'), text('留空跟随系统，支持 HTTP、HTTPS 与 SOCKS'), 'network.proxyUrl', {
                    maxLength: 2048
                }),
                createTextItem(text('GitHub 镜像'), text('可选；留空直连，镜像失败时自动回退'), 'network.githubMirror', {
                    maxLength: 2048
                }),
                createPasswordItem(text('GitHub 令牌'), text('可选；留空匿名访问，填写后提高 API 限额'), 'network.githubToken', {
                    maxLength: 512
                })
            ]),
            createSection('updater', text('插件更新'), [
                createSwitchItem(text('启动时检查更新'), text('每 12 小时最多检查一次'), 'updater.checkOnStartup'),
                createActionItem(text('检查更新'), text('优先使用 GitHub API；匿名限流时自动从公开 Release 获取版本'), 'checkPluginUpdate', {
                    label: text('检查'),
                    updateRole: 'check'
                }),
                createActionItem(text('下载更新'), text('校验 Release 包后暂存，重启 QQ 原位安装'), 'preparePluginUpdate', {
                    label: text('下载'),
                    child: true,
                    updateRole: 'prepare'
                })
            ]),
            createSection('floatingPanel', text('悬浮窗'), [
                createSwitchItem(text('启用悬浮窗'), text('允许通过快捷键打开工具箱'), 'floatingPanel.enabled'),
                createShortcutItem(text('唤出快捷键'), text('点击后按下新的快捷键'), 'floatingPanel.shortcut', {
                    requires: 'floatingPanel.enabled',
                    child: true
                })
            ]),
            createSection('debug', text('调试功能'), [
                createSwitchItem(text('诊断记录'), text('仅开启后记录关键功能状态与结果'), 'debug.enabled'),
                createActionItem(text('复制诊断报告'), text('复制版本、配置摘要与最近事件'), 'copyDiagnosticReport', {
                    label: text('复制'),
                    child: true
                }),
                createActionItem(text('导出诊断报告'), text('导出便于反馈问题的 JSON 文件'), 'exportDiagnosticReport', {
                    label: text('导出'),
                    child: true
                }),
                createActionItem(text('打开日志目录'), text('查看保留在本地的诊断记录'), 'openDiagnosticDir', {
                    label: text('打开'),
                    child: true
                }),
                createActionItem(text('清空诊断记录'), text('删除当前与上一份轮转日志'), 'clearDiagnosticLog', {
                    label: text('清空'),
                    child: true,
                    danger: true
                })
            ])
        );
        panel.querySelectorAll('.qqnt-toolbox-section[data-group-id]').forEach(section => {
            const content = section.querySelector('.qqnt-toolbox-section-content');
            const header = section.querySelector('.qqnt-toolbox-section-header');
            const contentId = `${rootId}-${section.dataset.groupId}`;
            if (content) {
                content.id = contentId;
            }
            header?.setAttribute('aria-controls', contentId);
        });
        if (settingsMode) {
            const meta = createElement('div', 'qqnt-toolbox-settings-meta');
            const plugin = Object.values(window.LiteLoader?.plugins || {})
                .find(item => item?.manifest?.slug === 'qqnt_toolbox');
            meta.append(
                createElement('span', 'qqnt-toolbox-settings-name', 'QQNT Toolbox'),
                createElement('span', 'qqnt-toolbox-settings-version', `v${plugin?.manifest?.version || '0.6.4'}`)
            );
            panel.append(meta, body);
            options.mount?.appendChild(panel);
        } else {
            panel.append(titlebar, body);
            document.body.appendChild(panel);
        }
        renderSimplifySections(panel);
        installGroupEvents(panel);
        installFeatureEvents(panel);
        updateConfigUi(panel);

        if (settingsMode) {
            return panel;
        }
        installPanelEvents(panel);

        const state = getPanelState();
        requestAnimationFrame(() => {
            if (!panel.hidden) {
                return;
            }
            const saved = hasSavedPanelPosition(state);
            const initialPosition = saved ? { x: Number(state.x), y: Number(state.y) } : centerPosition(panel);
            const initial = applyPosition(panel, initialPosition.x, initialPosition.y);
            setPanelState(initial);
            panel.hidden = !state.visible;
        });
        return panel;
    }

    function areRequirementsEnabled(value) {
        return !value || String(value).split('|').every(isFeatureEnabled);
    }

    function normalizeUpdateState(value) {
        const source = value && typeof value === 'object' ? value : {};
        const statuses = new Set([
            'idle', 'checking', 'current', 'available', 'downloading', 'ready', 'restarting', 'error'
        ]);
        return {
            status: statuses.has(source.status) ? source.status : 'idle',
            supported: source.supported !== false,
            currentVersion: String(source.currentVersion || ''),
            latestVersion: String(source.latestVersion || ''),
            pendingVersion: String(source.pendingVersion || ''),
            reason: String(source.reason || '')
        };
    }

    function getUpdateStatusText() {
        const current = currentUpdateState.currentVersion
            ? `v${currentUpdateState.currentVersion}`
            : text('当前版本');
        const latest = currentUpdateState.latestVersion
            ? `v${currentUpdateState.latestVersion}`
            : text('新版本');
        if (!currentUpdateState.supported) {
            return text('当前系统暂不支持自动安装');
        }
        switch (currentUpdateState.status) {
            case 'checking':
                return text('正在检查 GitHub Release');
            case 'current':
                return `${current}，${text('已是最新版')}`;
            case 'available':
                return `${text('发现')} ${latest}`;
            case 'downloading':
                return `${text('正在下载并校验')} ${latest}`;
            case 'ready':
                return `${latest} ${text('已就绪，点击“重启安装”后生效')}`;
            case 'restarting':
                return text('正在重启 QQ 并安装更新');
            case 'error': {
                const messages = {
                    'unsupported-platform': text('当前系统暂不支持自动安装'),
                    'github-rate-limited': text('GitHub API 匿名请求已达限额，公开 Release 回退也不可用；填写令牌或检查网络/代理后重试'),
                    'invalid-github-token': text('GitHub 令牌无效，请检查后重试'),
                    'invalid-proxy-url': text('代理地址无效，请检查网络设置'),
                    'invalid-mirror-url': text('GitHub 镜像地址无效，请检查网络设置'),
                    'installer-bootstrap-missing': text('更新引导文件缺失，请重新安装最新版')
                };
                return messages[currentUpdateState.reason] || text('更新操作失败，请重试');
            }
            default:
                return `${text('当前版本')} ${current}`;
        }
    }

    function updatePluginUpdaterUi(root) {
        const checkItem = root.querySelector('.qqnt-toolbox-item[data-update-role="check"]');
        const prepareItem = root.querySelector('.qqnt-toolbox-item[data-update-role="prepare"]');
        const checkButton = checkItem?.querySelector('.qqnt-toolbox-action');
        const prepareButton = prepareItem?.querySelector('.qqnt-toolbox-action');
        const checkMeta = checkItem?.querySelector('.qqnt-toolbox-item-meta');
        if (checkMeta) {
            checkMeta.textContent = getUpdateStatusText();
        }
        const busy = ['checking', 'downloading', 'restarting'].includes(currentUpdateState.status);
        if (checkButton && !panelActionFeedbackTimers.has(checkButton)) {
            checkButton.textContent = currentUpdateState.status === 'error' ? text('重试') : text('检查');
            checkButton.disabled = busy;
        }
        if (prepareButton && !panelActionFeedbackTimers.has(prepareButton)) {
            prepareButton.textContent = currentUpdateState.status === 'ready'
                ? text('重启安装')
                : text('下载');
            prepareButton.disabled = !['available', 'ready'].includes(currentUpdateState.status) ||
                !currentUpdateState.supported;
        }
        if (prepareItem) {
            prepareItem.dataset.disabled = String(prepareButton?.disabled !== false);
        }
    }

    function summarizeLocalStickerPath(value) {
        const filePath = String(value || '').trim();
        if (!filePath) {
            return text('尚未选择目录');
        }
        if (filePath.length <= 42) {
            return filePath;
        }
        const parts = filePath.replace(/\\/g, '/').split('/').filter(Boolean);
        const tail = parts.slice(-2).join('\\');
        return tail ? `…\\${tail}` : `…${filePath.slice(-38)}`;
    }

    function parseExactBytesDraft(value, unit, allowedUnits) {
        const textValue = String(value || '').trim();
        const normalizedUnit = String(unit || '').toUpperCase();
        const factors = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 };
        const match = textValue.match(/^(0|[1-9]\d*)(?:\.(\d{1,3}))?$/);
        if (!match || !allowedUnits.includes(normalizedUnit)) {
            return null;
        }
        const fraction = match[2] || '';
        const scale = 10n ** BigInt(fraction.length);
        const numerator = BigInt(match[1]) * scale + BigInt(fraction || '0');
        const byteNumerator = numerator * BigInt(factors[normalizedUnit]);
        if (byteNumerator % scale !== 0n) {
            return null;
        }
        const bytes = byteNumerator / scale;
        return bytes <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(bytes) : null;
    }

    function setCompositeValue(root, valueRole, unitRole, setting) {
        const input = root.querySelector(`[data-value-role="${valueRole}"]`);
        const select = root.querySelector(`[data-unit-role="${unitRole}"]`);
        if (input && document.activeElement !== input) {
            input.value = String(setting?.value ?? '');
        }
        if (select) {
            select.value = String(setting?.unit || '');
        }
    }

    function formatByteCount(value) {
        const bytes = Math.max(0, Number(value) || 0);
        for (const [unit, factor] of [['GB', 1024 ** 3], ['MB', 1024 ** 2], ['KB', 1024]]) {
            if (bytes >= factor) {
                return `${(bytes / factor).toFixed(bytes % factor ? 1 : 0)} ${unit}`;
            }
        }
        return `${bytes} B`;
    }

    function updateAntiRecallConfigUi(panel) {
        const rangeItem = panel.querySelector('.qqnt-toolbox-item[data-file-size-range-item="true"]');
        if (rangeItem) {
            const disabled = !areRequirementsEnabled(rangeItem.dataset.requires) ||
                (!configReady && Boolean(getBridge()));
            rangeItem.dataset.disabled = String(disabled);
            setCompositeValue(
                rangeItem,
                'file-min-value',
                'file-min-unit',
                currentConfig.receivedFileAutoDownload.sizeRange.min
            );
            setCompositeValue(
                rangeItem,
                'file-max-value',
                'file-max-unit',
                currentConfig.receivedFileAutoDownload.sizeRange.max
            );
            rangeItem.querySelectorAll('input, select').forEach(control => {
                control.disabled = disabled;
            });
            if (rangeItem.dataset.invalid !== 'true') {
                const meta = rangeItem.querySelector('.qqnt-toolbox-item-meta');
                if (meta) {
                    const range = currentConfig.receivedFileAutoDownload.sizeRange;
                    meta.textContent = `${range.min.value} ${range.min.unit} ～ ${range.max.value} ${range.max.unit}（闭区间）`;
                }
            }
        }
        const windowItem = panel.querySelector('.qqnt-toolbox-item[data-staging-window-item="true"]');
        if (windowItem) {
            setCompositeValue(
                windowItem,
                'staging-window-value',
                'staging-window-unit',
                currentConfig.antiRecallPreservation.stagingWindow
            );
            if (windowItem.dataset.invalid !== 'true') {
                const labels = { MINUTE: text('分钟'), HOUR: text('小时'), DAY: text('天') };
                const setting = currentConfig.antiRecallPreservation.stagingWindow;
                const meta = windowItem.querySelector('.qqnt-toolbox-item-meta');
                if (meta) {
                    meta.textContent = `当前 ${setting.value} ${labels[setting.unit] || setting.unit}；消息、图片和文件共用`;
                }
            }
        }
        const capacityItem = panel.querySelector('.qqnt-toolbox-item[data-staging-capacity-item="true"]');
        if (capacityItem) {
            setCompositeValue(
                capacityItem,
                'staging-capacity-value',
                'staging-capacity-unit',
                currentConfig.antiRecallPreservation.stagingCapacity
            );
            if (capacityItem.dataset.invalid !== 'true') {
                const meta = capacityItem.querySelector('.qqnt-toolbox-item-meta');
                const staging = currentAntiRecallStatus?.staging;
                const occupied = Math.max(0, Number(staging?.usedBytes) || 0) +
                    Math.max(0, Number(staging?.reservedBytes) || 0);
                const configured = parseExactBytesDraft(
                    currentConfig.antiRecallPreservation.stagingCapacity.value,
                    currentConfig.antiRecallPreservation.stagingCapacity.unit,
                    ['MB', 'GB']
                );
                if (meta) {
                    meta.textContent = configured < occupied
                        ? `当前占用 ${formatByteCount(occupied)}，新容量更低时暂停新任务但不删除已有资产`
                        : text('每账号独立；满额暂停，不淘汰保护期内资产');
                }
            }
        }
        const groupItem = panel.querySelector('.qqnt-toolbox-item[data-action="manageAutoDownloadGroups"]');
        const groupMeta = groupItem?.querySelector('.qqnt-toolbox-item-meta');
        if (groupMeta) {
            const count = currentConfig.receivedFileAutoDownload.groups.length;
            groupMeta.textContent = count ? `已选择 ${count} 个群` : text('未选择群，当前不会下载');
        }
        const closedLidStatus = currentAntiRecallStatus?.power?.closedLid;
        const closedLidItem = panel.querySelector(
            '.qqnt-toolbox-item[data-config-path="antiRecallPreservation.closedLidEnabled"]'
        );
        if (closedLidItem && closedLidStatus?.supported === false) {
            closedLidItem.dataset.disabled = 'true';
            const switchButton = closedLidItem.querySelector('.qqnt-toolbox-switch');
            if (switchButton) {
                switchButton.disabled = true;
            }
            const meta = closedLidItem.querySelector('.qqnt-toolbox-item-meta');
            if (meta) {
                meta.textContent = text('仅 macOS 支持接电关盖 helper');
            }
        }
        const uninstallItem = panel.querySelector('.qqnt-toolbox-item[data-action="uninstallClosedLidHelper"]');
        const uninstallButton = uninstallItem?.querySelector('.qqnt-toolbox-action');
        if (uninstallItem && uninstallButton && !panelActionFeedbackTimers.has(uninstallButton)) {
            const canUninstall = closedLidStatus?.supported !== false && closedLidStatus?.installed === true;
            uninstallItem.dataset.disabled = String(!canUninstall);
            uninstallButton.disabled = !canUninstall;
        }
        const statusItem = panel.querySelector('.qqnt-toolbox-item[data-anti-recall-status-item="true"]');
        const statusMeta = statusItem?.querySelector('.qqnt-toolbox-item-meta');
        if (statusMeta) {
            const staging = currentAntiRecallStatus?.staging;
            const power = currentAntiRecallStatus?.power;
            const pieces = [];
            if (staging) {
                pieces.push(
                    `${formatByteCount(staging.usedBytes)} + 预留 ${formatByteCount(staging.reservedBytes)} / ` +
                    `${formatByteCount(staging.capacityBytes)}`
                );
                pieces.push(`${staging.candidateCount || 0} 条候选`);
                if (staging.blockedCount) {
                    pieces.push(`${staging.blockedCount} 个因容量暂停`);
                }
                if (staging.nextExpiryAt) {
                    pieces.push(`最近到期 ${new Date(staging.nextExpiryAt).toLocaleString()}`);
                }
            }
            pieces.push(power?.blockerActive ? text('空闲防睡眠已启用') : text('空闲防睡眠未启用'));
            if (currentConfig.antiRecallPreservation.closedLidEnabled) {
                const closedLid = power?.closedLid;
                if (closedLid?.requested) {
                    pieces.push(text('接电关盖 helper 已请求运行'));
                } else if (closedLid?.lastError === 'closed-lid-helper-install-required') {
                    pieces.push(text('关盖 helper 等待管理员安装'));
                } else if (closedLid?.lastError === 'closed-lid-helper-unsupported') {
                    pieces.push(text('当前系统不支持接电关盖 helper'));
                } else if (closedLid?.lastError) {
                    pieces.push(`${text('关盖 helper 错误')}：${closedLid.lastError}`);
                } else if (closedLid?.installed) {
                    pieces.push(text('关盖 helper 已安装，等待防撤回任务'));
                } else {
                    pieces.push(text('关盖 helper 未运行'));
                }
            }
            statusMeta.textContent = pieces.join(' · ');
        }
    }

    async function commitFileSizeRange(panel) {
        const item = panel.querySelector('.qqnt-toolbox-item[data-file-size-range-item="true"]');
        if (!item) {
            return;
        }
        const read = role => item.querySelector(`[data-value-role="${role}"]`)?.value.trim();
        const unit = role => item.querySelector(`[data-unit-role="${role}"]`)?.value;
        const next = {
            min: { value: read('file-min-value'), unit: unit('file-min-unit') },
            max: { value: read('file-max-value'), unit: unit('file-max-unit') }
        };
        const minBytes = parseExactBytesDraft(next.min.value, next.min.unit, ['B', 'KB', 'MB', 'GB']);
        const maxBytes = parseExactBytesDraft(next.max.value, next.max.unit, ['B', 'KB', 'MB', 'GB']);
        const valid = Number.isSafeInteger(minBytes) && minBytes >= 1 &&
            Number.isSafeInteger(maxBytes) && maxBytes >= minBytes && maxBytes <= 600 * 1024 ** 2;
        const meta = item.querySelector('.qqnt-toolbox-item-meta');
        if (!valid) {
            item.dataset.invalid = 'true';
            if (meta) {
                meta.textContent = text('范围非法：必须精确到整数 B，且 1 B ≤ 下限 ≤ 上限 ≤ 600 MB');
            }
            return;
        }
        delete item.dataset.invalid;
        await setConfigValue('receivedFileAutoDownload.sizeRange', next);
    }

    async function commitStagingWindow(panel) {
        const item = panel.querySelector('.qqnt-toolbox-item[data-staging-window-item="true"]');
        const value = Number(item?.querySelector('[data-value-role="staging-window-value"]')?.value.trim());
        const unit = item?.querySelector('[data-unit-role="staging-window-unit"]')?.value;
        const factors = { MINUTE: 60 * 1000, HOUR: 60 * 60 * 1000, DAY: 24 * 60 * 60 * 1000 };
        const milliseconds = Number.isSafeInteger(value) ? value * (factors[unit] || 0) : 0;
        if (!item || milliseconds < 5 * 60 * 1000 || milliseconds > 30 * 24 * 60 * 60 * 1000) {
            item?.setAttribute('data-invalid', 'true');
            const meta = item?.querySelector('.qqnt-toolbox-item-meta');
            if (meta) {
                meta.textContent = text('保护窗口非法：必须是整数，换算后范围为 5 分钟～30 天');
            }
            return;
        }
        delete item.dataset.invalid;
        await setConfigValue('antiRecallPreservation.stagingWindow', { value, unit });
    }

    async function commitStagingCapacity(panel) {
        const item = panel.querySelector('.qqnt-toolbox-item[data-staging-capacity-item="true"]');
        const value = item?.querySelector('[data-value-role="staging-capacity-value"]')?.value.trim();
        const unit = item?.querySelector('[data-unit-role="staging-capacity-unit"]')?.value;
        const bytes = parseExactBytesDraft(value, unit, ['MB', 'GB']);
        if (!item || !Number.isSafeInteger(bytes) || bytes <= 0) {
            item?.setAttribute('data-invalid', 'true');
            const meta = item?.querySelector('.qqnt-toolbox-item-meta');
            if (meta) {
                meta.textContent = text('容量非法：仅支持 MB/GB，最多三位小数且必须精确到整数 B');
            }
            return;
        }
        delete item.dataset.invalid;
        await setConfigValue('antiRecallPreservation.stagingCapacity', { value, unit });
    }

    function updateConfigUi(panel = document.getElementById(PANEL_ID)) {
        if (!panel) {
            return;
        }
        panel.querySelectorAll('.qqnt-toolbox-item[data-config-path]').forEach(item => {
            const configPath = item.dataset.configPath;
            const requires = item.dataset.requires;
            const disabled = !areRequirementsEnabled(requires);
            item.dataset.disabled = String(disabled);
            const switchButton = item.querySelector('.qqnt-toolbox-switch');
            if (!switchButton) {
                return;
            }
            const configEnabled = isFeatureEnabled(configPath);
            const enabled = item.dataset.inverted === 'true' ? !configEnabled : configEnabled;
            switchButton.dataset.checked = String(enabled);
            switchButton.setAttribute('aria-checked', String(enabled));
            switchButton.title = enabled ? text('已开启') : text('已关闭');
            switchButton.disabled = disabled || (!configReady && Boolean(getBridge()));
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-swatch-item="true"]').forEach(item => {
            const buttons = Array.from(item.querySelectorAll('.qqnt-toolbox-swatch[data-config-path]'));
            if (!buttons.length) {
                return;
            }
            const disabled = !areRequirementsEnabled(item.dataset.requires);
            item.dataset.disabled = String(disabled);
            const configPath = buttons[0].dataset.configPath;
            const fallback = String(getByPath(DEFAULT_CONFIG, configPath) || '');
            const configured = String(getByPath(currentConfig, configPath) || fallback);
            const value = buttons.some(button => button.dataset.value === configured) ? configured : fallback;
            for (const button of buttons) {
                const checked = button.dataset.value === value;
                button.dataset.checked = String(checked);
                button.setAttribute('aria-checked', String(checked));
                button.tabIndex = checked ? 0 : -1;
                button.disabled = disabled || (!configReady && Boolean(getBridge()));
            }
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-choice-item="true"]').forEach(item => {
            const buttons = Array.from(item.querySelectorAll('.qqnt-toolbox-choice[data-config-path]'));
            if (!buttons.length) {
                return;
            }
            const disabled = !areRequirementsEnabled(item.dataset.requires);
            item.dataset.disabled = String(disabled);
            const configPath = buttons[0].dataset.configPath;
            const fallback = String(getByPath(DEFAULT_CONFIG, configPath) || '');
            const configured = String(getByPath(currentConfig, configPath) || fallback);
            const value = buttons.some(button => button.dataset.value === configured) ? configured : fallback;
            for (const button of buttons) {
                const checked = button.dataset.value === value;
                button.dataset.checked = String(checked);
                button.setAttribute('aria-checked', String(checked));
                button.tabIndex = checked ? 0 : -1;
                button.disabled = disabled || (!configReady && Boolean(getBridge()));
            }
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-color-item="true"]').forEach(item => {
            const requires = item.dataset.requires;
            const disabled = !areRequirementsEnabled(requires);
            item.dataset.disabled = String(disabled);
            item.querySelectorAll('.qqnt-toolbox-color-input[data-config-path]').forEach(input => {
                const fallback = getByPath(DEFAULT_CONFIG, input.dataset.configPath);
                input.value = normalizeColorHex(getByPath(currentConfig, input.dataset.configPath), fallback);
                input.disabled = disabled || (!configReady && Boolean(getBridge()));
            });
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-password-item="true"]').forEach(item => {
            const input = item.querySelector('.qqnt-toolbox-password-input[data-config-path]');
            if (!input) {
                return;
            }
            input.value = String(getByPath(currentConfig, input.dataset.configPath) || '');
            input.disabled = !areRequirementsEnabled(item.dataset.requires) || (!configReady && Boolean(getBridge()));
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-text-item="true"]').forEach(item => {
            const input = item.querySelector('.qqnt-toolbox-text-input[data-config-path]');
            if (!input) {
                return;
            }
            input.value = String(getByPath(currentConfig, input.dataset.configPath) || '');
            input.disabled = !areRequirementsEnabled(item.dataset.requires) || (!configReady && Boolean(getBridge()));
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-number-item="true"]').forEach(item => {
            const input = item.querySelector('.qqnt-toolbox-number-input[data-config-path]');
            if (!input) {
                return;
            }
            const fallback = Number(getByPath(DEFAULT_CONFIG, input.dataset.configPath)) || 1;
            const value = Math.trunc(Number(getByPath(currentConfig, input.dataset.configPath)));
            input.value = String(Number.isFinite(value) ? clamp(value, Number(input.min), Number(input.max)) : fallback);
            input.disabled = !areRequirementsEnabled(item.dataset.requires) || (!configReady && Boolean(getBridge()));
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-shortcut-item="true"]').forEach(item => {
            const button = item.querySelector('.qqnt-toolbox-shortcut-button[data-config-path]');
            if (!button) {
                return;
            }
            const disabled = !areRequirementsEnabled(item.dataset.requires) || (!configReady && Boolean(getBridge()));
            item.dataset.disabled = String(disabled);
            button.disabled = disabled;
            if (button.dataset.capturing !== 'true') {
                button.textContent = formatShortcut(getByPath(currentConfig, button.dataset.configPath));
            }
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-action]').forEach(item => {
            const disabled = !areRequirementsEnabled(item.dataset.requires) || (!configReady && Boolean(getBridge()));
            item.dataset.disabled = String(disabled);
            const button = item.querySelector('.qqnt-toolbox-action[data-action]');
            if (button) {
                button.disabled = disabled || panelActionFeedbackTimers.has(button);
            }
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-auto-reaction-summary="true"]').forEach(item => {
            const count = currentConfig.entertainment.autoReaction.emojiIds.length;
            const meta = item.querySelector('.qqnt-toolbox-item-meta');
            if (meta) {
                meta.textContent = count
                    ? text(`已选择 ${count} 个`)
                    : text('尚未选择表情');
            }
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-local-sticker-path-summary="true"]').forEach(item => {
            const filePath = String(currentConfig.localStickers.path || '').trim();
            const meta = item.querySelector('.qqnt-toolbox-item-meta');
            if (meta) {
                meta.textContent = summarizeLocalStickerPath(filePath);
                meta.title = filePath;
            }
        });
        panel.querySelectorAll('.qqnt-toolbox-item[data-message-image-directory-summary="true"]').forEach(item => {
            const directory = String(currentConfig.messageTweaks.messageToImageDirectory || '').trim();
            const meta = item.querySelector('.qqnt-toolbox-item-meta');
            if (meta) {
                meta.textContent = directory
                    ? summarizeLocalStickerPath(directory)
                    : text('data\\qqnt_toolbox\\message-images');
                meta.title = directory;
            }
        });
        updateAntiRecallConfigUi(panel);
        updatePluginUpdaterUi(panel);
        updateGroupUi(panel);
    }

    async function setConfigValue(configPath, value) {
        const nextConfig = clonePlain(currentConfig);
        setByPath(nextConfig, configPath, value);
        currentConfig = normalizeRendererConfig(nextConfig);
        syncMessageBadgeObserver(true);
        refreshConfigViews();
        scheduleRepeatEntrypointRefresh();
        scheduleInterfaceTweaksRefresh();
        const bridge = getBridge();
        if (!bridge?.setConfig) {
            syncReactionLimitFeature();
            syncRendererReadyDiagnostic();
            return;
        }
        try {
            currentConfig = normalizeRendererConfig(await bridge.setConfig(currentConfig));
        } catch {
        } finally {
            configReady = true;
            syncReactionLimitFeature();
            syncMessageBadgeObserver(true);
            refreshConfigViews();
            scheduleRepeatEntrypointRefresh();
            scheduleInterfaceTweaksRefresh();
            syncRendererReadyDiagnostic();
        }
    }

    async function setConfigBoolean(configPath, enabled) {
        return setConfigValue(configPath, enabled);
    }

    function stopShortcutCapture(value = '') {
        if (!activeShortcutCapture) {
            return;
        }
        const capture = activeShortcutCapture;
        activeShortcutCapture = null;
        window.removeEventListener('keydown', capture.onKeyDown, true);
        window.removeEventListener('keyup', capture.onKeyUp, true);
        window.removeEventListener('blur', capture.onBlur, true);
        capture.button.dataset.capturing = 'false';
        if (value) {
            setConfigValue(capture.button.dataset.configPath, value);
        } else {
            refreshConfigViews();
        }
    }

    function beginShortcutCapture(button) {
        stopShortcutCapture();
        let modifierCandidate = '';
        const consumeEvent = event => {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation?.();
        };
        const onKeyDown = event => {
            consumeEvent(event);
            if (event.code === 'Escape') {
                stopShortcutCapture();
                return;
            }
            if (event.repeat) {
                return;
            }
            const value = shortcutFromEvent(event);
            if (!value) {
                return;
            }
            if (isModifierCode(event.code)) {
                modifierCandidate = value;
                return;
            }
            stopShortcutCapture(value);
        };
        const onKeyUp = event => {
            consumeEvent(event);
            if (!modifierCandidate || !isModifierCode(event.code)) {
                return;
            }
            if (!event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey) {
                stopShortcutCapture(modifierCandidate);
            }
        };
        const onBlur = () => stopShortcutCapture();
        activeShortcutCapture = { button, onKeyDown, onKeyUp, onBlur };
        button.dataset.capturing = 'true';
        button.textContent = text('请按下快捷键');
        button.focus();
        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('keyup', onKeyUp, true);
        window.addEventListener('blur', onBlur, true);
    }

    function installFeatureEvents(panel) {
        panel.addEventListener('click', event => {
            const shortcutButton = event.target.closest?.('.qqnt-toolbox-shortcut-button[data-config-path]');
            if (shortcutButton && panel.contains(shortcutButton)) {
                event.preventDefault();
                event.stopPropagation();
                if (!shortcutButton.disabled) {
                    beginShortcutCapture(shortcutButton);
                }
                return;
            }
            const actionButton = event.target.closest?.('.qqnt-toolbox-action[data-action]');
            if (actionButton && panel.contains(actionButton)) {
                event.preventDefault();
                event.stopPropagation();
                runPanelAction(actionButton.dataset.action, actionButton);
                return;
            }
            const swatchButton = event.target.closest?.('.qqnt-toolbox-swatch[data-config-path]');
            if (swatchButton && panel.contains(swatchButton)) {
                event.preventDefault();
                event.stopPropagation();
                if (!swatchButton.disabled) {
                    setConfigValue(swatchButton.dataset.configPath, swatchButton.dataset.value);
                }
                return;
            }
            const choiceButton = event.target.closest?.('.qqnt-toolbox-choice[data-config-path]');
            if (choiceButton && panel.contains(choiceButton)) {
                event.preventDefault();
                event.stopPropagation();
                if (!choiceButton.disabled) {
                    setConfigValue(choiceButton.dataset.configPath, choiceButton.dataset.value);
                }
                return;
            }
            const switchButton = event.target.closest?.('.qqnt-toolbox-switch[data-config-path]');
            if (!switchButton || !panel.contains(switchButton)) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            if (switchButton.disabled) {
                return;
            }
            const configPath = switchButton.dataset.configPath;
            const nextChecked = switchButton.dataset.checked !== 'true';
            const item = switchButton.closest('.qqnt-toolbox-item');
            setConfigBoolean(configPath, item?.dataset.inverted === 'true' ? !nextChecked : nextChecked);
        });
        panel.addEventListener('change', event => {
            const composite = event.target.closest?.(
                '.qqnt-toolbox-item[data-file-size-range-item="true"], ' +
                '.qqnt-toolbox-item[data-staging-window-item="true"], ' +
                '.qqnt-toolbox-item[data-staging-capacity-item="true"]'
            );
            if (composite && panel.contains(composite)) {
                if (composite.dataset.fileSizeRangeItem === 'true') {
                    commitFileSizeRange(panel);
                } else if (composite.dataset.stagingWindowItem === 'true') {
                    commitStagingWindow(panel);
                } else {
                    commitStagingCapacity(panel);
                }
                return;
            }
            const numberInput = event.target.closest?.('.qqnt-toolbox-number-input[data-config-path]');
            if (numberInput && panel.contains(numberInput) && !numberInput.disabled) {
                const fallback = Number(getByPath(DEFAULT_CONFIG, numberInput.dataset.configPath)) || 1;
                const rawValue = numberInput.value.trim();
                const value = /^\d+$/.test(rawValue) ? Math.trunc(Number(rawValue)) : fallback;
                const normalized = clamp(
                    Number.isFinite(value) ? value : fallback,
                    Number(numberInput.min),
                    Number(numberInput.max)
                );
                numberInput.value = String(normalized);
                setConfigValue(numberInput.dataset.configPath, normalized);
                return;
            }
            const passwordInput = event.target.closest?.('.qqnt-toolbox-password-input[data-config-path]');
            if (passwordInput && panel.contains(passwordInput) && !passwordInput.disabled) {
                setConfigValue(passwordInput.dataset.configPath, passwordInput.value);
                return;
            }
            const textInput = event.target.closest?.('.qqnt-toolbox-text-input[data-config-path]');
            if (textInput && panel.contains(textInput) && !textInput.disabled) {
                setConfigValue(textInput.dataset.configPath, textInput.value);
                return;
            }
            const colorInput = event.target.closest?.('.qqnt-toolbox-color-input[data-config-path]');
            if (!colorInput || !panel.contains(colorInput) || colorInput.disabled) {
                return;
            }
            const fallback = getByPath(DEFAULT_CONFIG, colorInput.dataset.configPath);
            setConfigValue(colorInput.dataset.configPath, normalizeColorHex(colorInput.value, fallback));
        });
        panel.addEventListener('input', event => {
            const sizeInput = event.target.closest?.('.qqnt-toolbox-size-input[data-value-role]');
            if (sizeInput && panel.contains(sizeInput) && !sizeInput.disabled) {
                const integer = sizeInput.dataset.valueRole === 'staging-window-value';
                const normalized = integer
                    ? sizeInput.value.replace(/\D/g, '').slice(0, 5)
                    : sizeInput.value.replace(/[^\d.]/g, '')
                        .replace(/^(\d*\.?\d{0,3}).*$/, '$1')
                        .slice(0, 12);
                if (sizeInput.value !== normalized) {
                    sizeInput.value = normalized;
                }
                return;
            }
            const numberInput = event.target.closest?.('.qqnt-toolbox-number-input[data-config-path]');
            if (!numberInput || !panel.contains(numberInput) || numberInput.disabled) {
                return;
            }
            const digits = numberInput.value.replace(/\D/g, '').slice(0, Number(numberInput.maxLength) || 4);
            if (numberInput.value !== digits) {
                numberInput.value = digits;
            }
        });
        panel.addEventListener('keydown', event => {
            const choiceButton = event.target.closest?.('.qqnt-toolbox-choice[data-config-path]');
            if (choiceButton && !choiceButton.disabled && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
                const buttons = Array.from(choiceButton.parentElement?.querySelectorAll(
                    '.qqnt-toolbox-choice[data-config-path]:not(:disabled)'
                ) || []);
                const currentIndex = buttons.indexOf(choiceButton);
                const direction = event.key === 'ArrowRight' ? 1 : -1;
                const next = buttons[(currentIndex + direction + buttons.length) % buttons.length];
                if (next) {
                    event.preventDefault();
                    next.focus();
                    next.click();
                }
                return;
            }
            const swatchButton = event.target.closest?.('.qqnt-toolbox-swatch[data-config-path]');
            if (swatchButton && !swatchButton.disabled && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
                const buttons = Array.from(swatchButton.parentElement?.querySelectorAll(
                    '.qqnt-toolbox-swatch[data-config-path]:not(:disabled)'
                ) || []);
                const currentIndex = buttons.indexOf(swatchButton);
                const direction = event.key === 'ArrowRight' ? 1 : -1;
                const next = buttons[(currentIndex + direction + buttons.length) % buttons.length];
                if (next) {
                    event.preventDefault();
                    next.focus();
                    next.click();
                }
                return;
            }
            const input = event.target.closest?.(
                '.qqnt-toolbox-password-input[data-config-path], .qqnt-toolbox-text-input[data-config-path], ' +
                '.qqnt-toolbox-number-input[data-config-path], .qqnt-toolbox-size-input[data-value-role]'
            );
            if (input && event.key === 'Enter') {
                input.blur();
            }
        });
    }

    function showPanelActionFeedback(button, label, result = '', timeoutMs = 1200) {
        if (!(button instanceof HTMLButtonElement)) {
            return;
        }
        window.clearTimeout(panelActionFeedbackTimers.get(button));
        button.dataset.defaultLabel ||= button.textContent || text('打开');
        button.textContent = label;
        button.dataset.result = result;
        button.disabled = true;
        if (timeoutMs <= 0) {
            panelActionFeedbackTimers.set(button, 0);
            return;
        }
        const timer = window.setTimeout(() => {
            button.textContent = button.dataset.defaultLabel;
            delete button.dataset.result;
            panelActionFeedbackTimers.delete(button);
            updateConfigUi(button.closest(`#${PANEL_ID}, #${SETTINGS_ID}`));
        }, 1200);
        panelActionFeedbackTimers.set(button, timer);
    }

    async function runPanelAction(action, button = null) {
        const bridge = getBridge();
        if (action === 'editAutoReactionEmojis') {
            getAutoReactionEditor().open(button);
            return;
        }
        if (action === 'manageLocalStickers') {
            getLocalStickerManager().open('packs', button);
            return;
        }
        if (action === 'manageMessageImages') {
            getMessageImageManager().open(button);
            return;
        }
        if (action === 'manageOnlineVoiceSources') {
            getOnlineVoiceSourceManager().open(button);
            return;
        }
        if (action === 'manageAutoDownloadGroups') {
            getAutoDownloadPeerEditor().open(button);
            return;
        }
        if (action === 'clearRecallCache' && !window.confirm(
            text('将永久删除当前账号的撤回消息、归档图片、归档文件和暂存数据。确定继续吗？')
        )) {
            return;
        }
        showPanelActionFeedback(button, text('处理中'), 'pending', 0);
        try {
            let result = null;
            const diagnosticActions = new Set([
                'copyDiagnosticReport',
                'exportDiagnosticReport',
                'openDiagnosticDir',
                'clearDiagnosticLog'
            ]);
            if (diagnosticActions.has(action) && typeof bridge?.runDiagnosticAction !== 'function') {
                throw new Error('The diagnostics bridge is unavailable.');
            }
            if (action === 'openRecallDir') {
                result = await bridge?.openRecallDir?.();
            } else if (action === 'openRecallImageDir') {
                result = await bridge?.openRecallImageDir?.();
            } else if (action === 'viewRecallMessages') {
                result = await bridge?.viewRecallMessages?.();
            } else if (action === 'clearRecallCache') {
                result = await bridge?.clearRecallCache?.();
            } else if (action === 'manageRecallFilterPeers') {
                getRecallFilterEditor().open(button);
            } else if (action === 'uninstallClosedLidHelper') {
                if (typeof bridge?.uninstallClosedLidHelper !== 'function') {
                    throw new Error('The closed-lid helper bridge is unavailable.');
                }
                result = await bridge.uninstallClosedLidHelper();
                currentAntiRecallStatus = result;
            } else if (action === 'editContextMenuOrder') {
                getContextMenuOrderController().openEditor();
            } else if (action === 'chooseMessageImageDirectory') {
                if (typeof bridge?.chooseMessageImageDirectory !== 'function') {
                    throw new Error('The message image directory bridge is unavailable.');
                }
                result = await bridge.chooseMessageImageDirectory();
                if (result?.ok && result.path) {
                    await setConfigValue('messageTweaks.messageToImageDirectory', result.path);
                }
            } else if (action === 'copyDiagnosticReport') {
                result = await bridge?.runDiagnosticAction?.('copy-report');
            } else if (action === 'exportDiagnosticReport') {
                result = await bridge?.runDiagnosticAction?.('export-report');
            } else if (action === 'openDiagnosticDir') {
                result = await bridge?.runDiagnosticAction?.('open-directory');
            } else if (action === 'clearDiagnosticLog') {
                result = await bridge?.runDiagnosticAction?.('clear');
            } else if (action === 'checkPluginUpdate') {
                if (typeof bridge?.checkForUpdates !== 'function') {
                    throw new Error('The updater bridge is unavailable.');
                }
                result = await bridge.checkForUpdates({ force: true });
                currentUpdateState = normalizeUpdateState(result);
                refreshConfigViews();
            } else if (action === 'preparePluginUpdate') {
                if (currentUpdateState.status === 'ready') {
                    if (typeof bridge?.restartForUpdate !== 'function') {
                        throw new Error('The updater restart bridge is unavailable.');
                    }
                    result = await bridge.restartForUpdate();
                } else {
                    if (typeof bridge?.prepareUpdate !== 'function') {
                        throw new Error('The updater bridge is unavailable.');
                    }
                    result = await bridge.prepareUpdate();
                }
                currentUpdateState = normalizeUpdateState(result);
                refreshConfigViews();
            } else {
                throw new Error('Unknown panel action.');
            }
            if (result?.canceled) {
                showPanelActionFeedback(button, button?.dataset.defaultLabel || text('选择'));
                return;
            }
            if (result?.ok === false) {
                throw new Error(result.reason || 'The action failed.');
            }
            const labels = {
                copyDiagnosticReport: text('已复制'),
                exportDiagnosticReport: text('已导出'),
                openDiagnosticDir: text('已打开'),
                clearDiagnosticLog: text('已清空'),
                clearRecallCache: text('已清理'),
                uninstallClosedLidHelper: text('已卸载'),
                chooseMessageImageDirectory: text('已选择'),
                checkPluginUpdate: result?.status === 'available' ? text('有更新') : text('已检查'),
                preparePluginUpdate: result?.status === 'restarting' ? text('正在重启') : text('已下载')
            };
            showPanelActionFeedback(button, labels[action] || text('完成'), 'success');
        } catch (error) {
            showPanelActionFeedback(button, text('失败'), 'error');
            recordRendererDiagnostic('panel-action.failed', {
                action,
                errorName: error?.name || 'Error',
                errorMessage: String(error?.message || error || '')
            }, 'warn');
        }
    }

    function installGroupEvents(panel) {
        panel.addEventListener('click', event => {
            const header = event.target.closest?.('.qqnt-toolbox-section-header[data-group-id]');
            if (!header || !panel.contains(header)) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            const groupId = header.dataset.groupId;
            setPanelGroupExpanded(groupId, !isPanelGroupExpanded(groupId));
            updateGroupUi(panel);
            if (panel.id === PANEL_ID) {
                requestAnimationFrame(() => {
                    const rect = panel.getBoundingClientRect();
                    const position = applyPosition(panel, rect.left, rect.top);
                    setPanelState(position);
                });
            }
        });
    }

    function setVisible(panel, visible) {
        panel.hidden = !visible;
        if (visible) {
            const rect = panel.getBoundingClientRect();
            const state = getPanelState();
            const fallback = centerPosition(panel);
            const savedX = Number(state.x);
            const savedY = Number(state.y);
            const saved = hasSavedPanelPosition(state);
            const position = rect.width && rect.height
                ? applyPosition(panel, saved ? savedX : fallback.x, saved ? savedY : fallback.y)
                : fallback;
            setPanelState({ ...position, visible: true });
            updateConfigUi(panel);
        } else {
            setPanelState({ visible: false });
        }
    }

    function togglePanel() {
        const panel = createPanel();
        setVisible(panel, panel.hidden);
    }

    function handleFloatingPanelEscape(event) {
        if (event.key !== 'Escape' || activeShortcutCapture) {
            return;
        }
        const panel = document.getElementById(PANEL_ID);
        if (!panel || panel.hidden || !panel.isConnected || panel.getClientRects().length === 0) {
            return;
        }
        const upperLayer = Array.from(document.querySelectorAll([
            '[role="dialog"]',
            '[role="menu"]',
            '#qqnt-toolbox-voice-library',
            `#${POKE_FALLBACK_MENU_ID}`,
            `#${REPEAT_FALLBACK_MENU_ID}`
        ].join(','))).find(element =>
            element !== panel &&
            !panel.contains(element) &&
            element.getClientRects().length > 0
        );
        if (upperLayer) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        setVisible(panel, false);
    }

    function installPanelEvents(panel) {
        const titlebar = panel.querySelector('.qqnt-toolbox-titlebar');
        const close = panel.querySelector('.qqnt-toolbox-close');
        let dragState = null;
        const closePanel = event => {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation?.();
            dragState = null;
            setVisible(panel, false);
        };
        close.addEventListener('pointerdown', closePanel, true);
        close.addEventListener('mousedown', closePanel, true);
        close.addEventListener('click', closePanel, true);

        titlebar.addEventListener('pointerdown', event => {
            if (event.button !== 0) {
                return;
            }
            if (event.target instanceof Element && event.target.closest('button, [role="button"], input, select, textarea, a')) {
                return;
            }
            const rect = panel.getBoundingClientRect();
            dragState = {
                pointerId: event.pointerId,
                offsetX: event.clientX - rect.left,
                offsetY: event.clientY - rect.top
            };
            titlebar.setPointerCapture(event.pointerId);
            event.preventDefault();
        });
        titlebar.addEventListener('pointermove', event => {
            if (!dragState || dragState.pointerId !== event.pointerId) {
                return;
            }
            applyPosition(panel, event.clientX - dragState.offsetX, event.clientY - dragState.offsetY);
        });
        titlebar.addEventListener('pointerup', event => {
            if (!dragState || dragState.pointerId !== event.pointerId) {
                return;
            }
            dragState = null;
            const rect = panel.getBoundingClientRect();
            const position = applyPosition(panel, rect.left, rect.top);
            setPanelState({ ...position, hasUserPosition: true });
        });
        titlebar.addEventListener('pointercancel', () => {
            dragState = null;
        });
    }

    function setToolboxHidden(element, hidden) {
        if (!element?.style) {
            return;
        }
        if (hidden) {
            if (element.dataset.qqntToolboxHidden !== 'true') {
                element.dataset.qqntToolboxHidden = 'true';
                element.dataset.qqntToolboxPreviousDisplay = element.style.display || '';
            }
            if (element.style.getPropertyValue('display') === 'none' && element.style.getPropertyPriority('display') === 'important') {
                return;
            }
            element.style.setProperty('display', 'none', 'important');
            return;
        }
        if (element.dataset.qqntToolboxHidden === 'true') {
            const previousDisplay = element.dataset.qqntToolboxPreviousDisplay || '';
            if (previousDisplay) {
                element.style.display = previousDisplay;
            } else {
                element.style.removeProperty('display');
            }
            delete element.dataset.qqntToolboxHidden;
            delete element.dataset.qqntToolboxPreviousDisplay;
        }
    }

    function setSelectorHidden(selector, hidden) {
        document.querySelectorAll(selector).forEach(element => setToolboxHidden(element, hidden));
    }

    function elementMatchesAnyLabel(element, labels) {
        const normalizedLabels = labels.map(label => compactText(label)).filter(Boolean);
        const attributeValues = [
            element.getAttribute?.('aria-label'),
            element.getAttribute?.('title'),
            element.getAttribute?.('data-title'),
            element.getAttribute?.('data-text')
        ].map(compactText).filter(Boolean);
        if (attributeValues.some(value =>
            normalizedLabels.some(label => matchesControlLabelValue(value, label)))) {
            return true;
        }
        const textContent = compactText(element.textContent);
        return normalizedLabels.some(label => textContent === label);
    }

    function getLabeledControlTarget(element) {
        const menuItem = element.closest?.('.q-context-menu-item, [role="menuitem"], .func-menu__item_wrap');
        if (menuItem) {
            return menuItem;
        }
        let contextItem = element.closest?.('[class*="context-menu-item"]');
        while (contextItem?.parentElement?.matches?.('[class*="context-menu-item"]')) {
            contextItem = contextItem.parentElement;
        }
        return contextItem || element.closest?.('button') || element;
    }

    function collectLabeledControlTargets(labels) {
        const selector = [
            '.func-menu__item_wrap',
            '.q-context-menu-item',
            '[class*="context-menu-item"]',
            '[role="menuitem"]',
            '[aria-label]',
            '[title]',
            'button'
        ].join(',');
        const targets = new Set();
        document.querySelectorAll(selector).forEach(element => {
            if (element.closest([
                `#${PANEL_ID}`,
                `#${SETTINGS_ID}`,
                '.recent-contact',
                '.recent-contact-list--wrapper',
                '.aio',
                '.chat-msg-area',
                '.chat-record-list',
                '.msg-record-container',
                '.record-msg-panel'
            ].join(','))) {
                return;
            }
            if (elementMatchesAnyLabel(element, labels)) {
                targets.add(getLabeledControlTarget(element));
            }
        });
        return new Set(Array.from(targets).filter(target =>
            !Array.from(targets).some(other => other !== target && target.contains(other))
        ));
    }

    function applyLabeledControlVisibility(rules) {
        const nextHiddenElements = new Set();
        for (const rule of rules) {
            if (!rule.hidden) {
                continue;
            }
            for (const element of collectLabeledControlTargets(rule.labels)) {
                nextHiddenElements.add(element);
            }
        }
        for (const element of labeledHiddenElements) {
            if (!nextHiddenElements.has(element)) {
                setToolboxHidden(element, false);
            }
        }
        for (const element of nextHiddenElements) {
            setToolboxHidden(element, true);
        }
        labeledHiddenElements = nextHiddenElements;
    }

    function normalizeSimplifyItemName(value) {
        return normalizeDynamicControlLabel(normalizeText(value));
    }

    function getSimplifyItemName(element) {
        const candidates = [
            element,
            element.querySelector?.('.icon-item[aria-label]'),
            element.querySelector?.('[aria-label]'),
            element.querySelector?.('[title]'),
            element.closest?.('.bar-icon[aria-label]')
        ].filter(Boolean);
        for (const candidate of candidates) {
            for (const attribute of ['aria-label', 'title', 'data-title', 'data-text']) {
                const value = normalizeSimplifyItemName(candidate.getAttribute?.(attribute));
                if (value) {
                    return value;
                }
            }
        }
        return normalizeSimplifyItemName(element.textContent);
    }

    function getSimplifyItemId(element, prefix, name) {
        return normalizeText(element.id) || `${prefix}:${compactText(name)}`;
    }

    function collectSimplifyItems(elements, bucket, prefix) {
        for (const element of elements) {
            if (element.style?.display === 'none' && element.dataset.qqntToolboxHidden !== 'true') {
                continue;
            }
            const name = getSimplifyItemName(element);
            if (!name) {
                continue;
            }
            const id = getSimplifyItemId(element, prefix, name);
            bucket.set(id, { id, name });
        }
    }

    function mergeSimplifyItemList(currentItems, discoveredItems) {
        const normalizedCurrent = new Map();
        for (const source of Array.isArray(currentItems) ? currentItems : []) {
            const name = normalizeSimplifyItemName(source?.name) || normalizeSimplifyItemName(source?.id);
            if (!name) {
                continue;
            }
            const rawId = String(source?.id ?? '');
            const prefix = rawId.match(/^(sidebar-top|sidebar-bottom|top-func|chat-func):/)?.[1];
            const id = prefix ? `${prefix}:${compactText(name)}` : rawId;
            const previous = normalizedCurrent.get(id);
            normalizedCurrent.set(id, {
                id,
                name,
                enabled: (previous?.enabled !== false) && source?.enabled !== false
            });
        }
        const current = Array.from(normalizedCurrent.values());
        const byId = new Map(current.map(item => [String(item?.id), item]));
        const byName = new Map(current.map(item => [compactText(item?.name), item]));
        const next = [];
        const included = new Set();
        for (const item of discoveredItems.values()) {
            const previous = byId.get(String(item.id)) || byName.get(compactText(item.name));
            next.push({
                id: item.id,
                name: item.name,
                enabled: previous?.enabled !== false
            });
            included.add(String(item.id));
            if (previous?.id !== undefined && previous?.id !== null) {
                included.add(String(previous.id));
            }
        }
        for (const item of current) {
            if (item?.id === undefined || item?.id === null || included.has(String(item.id))) {
                continue;
            }
            next.push({
                id: item.id,
                name: normalizeText(item.name) || String(item.id),
                enabled: item.enabled !== false
            });
        }
        return next;
    }

    function scheduleSimplifyConfigSave() {
        if (!configReady || simplifyConfigSaveTimer) {
            return;
        }
        simplifyConfigSaveTimer = window.setTimeout(async () => {
            simplifyConfigSaveTimer = 0;
            const bridge = getBridge();
            if (!bridge?.setConfig) {
                return;
            }
            try {
                currentConfig = normalizeRendererConfig(await bridge.setConfig(clonePlain(currentConfig)));
                refreshConfigViews();
            } catch {
            }
        }, 180);
    }

    function discoverSimplifyItems(groups) {
        collectSimplifyItems(groups.sideTop, discoveredSimplifyItems.sideTop, 'sidebar-top');
        collectSimplifyItems(groups.sideBottom, discoveredSimplifyItems.sideBottom, 'sidebar-bottom');
        collectSimplifyItems(groups.topFunc, discoveredSimplifyItems.topFunc, 'top-func');
        collectSimplifyItems(groups.chatFunc, discoveredSimplifyItems.chatFunc, 'chat-func');
        if (!configReady) {
            return;
        }
        const next = {
            sideBar: {
                top: mergeSimplifyItemList(currentConfig.sideBar?.top, discoveredSimplifyItems.sideTop),
                bottom: mergeSimplifyItemList(currentConfig.sideBar?.bottom, discoveredSimplifyItems.sideBottom)
            },
            topFuncBar: mergeSimplifyItemList(currentConfig.topFuncBar, discoveredSimplifyItems.topFunc),
            chatFuncBar: mergeSimplifyItemList(currentConfig.chatFuncBar, discoveredSimplifyItems.chatFunc)
        };
        const changed = JSON.stringify(currentConfig.sideBar) !== JSON.stringify(next.sideBar) ||
            JSON.stringify(currentConfig.topFuncBar) !== JSON.stringify(next.topFuncBar) ||
            JSON.stringify(currentConfig.chatFuncBar) !== JSON.stringify(next.chatFuncBar);
        if (!changed) {
            return;
        }
        currentConfig.sideBar = next.sideBar;
        currentConfig.topFuncBar = next.topFuncBar;
        currentConfig.chatFuncBar = next.chatFuncBar;
        refreshConfigViews();
        scheduleSimplifyConfigSave();
    }

    function applySimplifyVisibility(elements, items, prefix) {
        const byId = new Map((Array.isArray(items) ? items : []).map(item => [String(item?.id), item]));
        const byName = new Map((Array.isArray(items) ? items : []).map(item => [compactText(item?.name), item]));
        for (const element of elements) {
            const name = getSimplifyItemName(element);
            const id = getSimplifyItemId(element, prefix, name);
            const item = byId.get(id) || byName.get(compactText(name));
            setToolboxHidden(element, item?.enabled === false);
        }
    }

    function observeSimplifyBars() {
        const containers = Array.from(document.querySelectorAll([
            '.sidebar-wrapper .sidebar__upper .nav.sidebar__nav',
            '.sidebar-wrapper .sidebar__lower',
            '.panel-header__action .func-bar-native',
            '.chat-func-bar .func-bar-native'
        ].join(',')));
        if (containers.length === simplifyObservedContainers.length &&
            containers.every((container, index) => container === simplifyObservedContainers[index])) {
            return;
        }
        simplifyBarObserver?.disconnect();
        simplifyObservedContainers = containers;
        simplifyBarObserver = new MutationObserver(scheduleInterfaceTweaksRefresh);
        for (const container of containers) {
            simplifyBarObserver.observe(container, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['aria-label', 'id', 'style']
            });
        }
    }

    function applySimplifyTweaks() {
        const groups = {
            sideTop: Array.from(document.querySelectorAll('.sidebar-wrapper .sidebar__upper .nav.sidebar__nav .nav-item')),
            sideBottom: Array.from(document.querySelectorAll('.sidebar-wrapper .sidebar__lower .func-menu__item_wrap')),
            topFunc: Array.from(document.querySelectorAll('.panel-header__action .func-bar-native > div')),
            chatFunc: Array.from(document.querySelectorAll('.chat-func-bar .func-bar-native > div'))
        };
        observeSimplifyBars();
        discoverSimplifyItems(groups);
        applySimplifyVisibility(groups.sideTop, currentConfig.sideBar?.top, 'sidebar-top');
        applySimplifyVisibility(groups.sideBottom, currentConfig.sideBar?.bottom, 'sidebar-bottom');
        applySimplifyVisibility(groups.topFunc, currentConfig.topFuncBar, 'top-func');
        applySimplifyVisibility(groups.chatFunc, currentConfig.chatFuncBar, 'chat-func');
    }

    function handleProfileCardHover(event) {
        if (!isConfigEnabled('interfaceTweaks.preventProfileCardHover')) {
            return;
        }
        const isProfileTrigger = (event.composedPath?.() || [event.target]).some(item =>
            item instanceof Element && item.matches(PROFILE_CARD_HOVER_TRIGGER_SELECTOR)
        );
        if (!isProfileTrigger) {
            return;
        }
        event.stopPropagation();
        event.stopImmediatePropagation?.();
    }

    function installProfileCardHoverBlocker() {
        for (const eventName of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter']) {
            document.addEventListener(eventName, handleProfileCardHover, true);
        }
    }

    function handleChatToolbarHover(event) {
        if (!isConfigEnabled('interfaceTweaks.preventChatToolbarHoverExpand')) {
            return;
        }
        const trigger = (event.composedPath?.() || [event.target]).find(item =>
            item instanceof Element && CHAT_TOOLBAR_HOVER_TRIGGER_IDS.has(item.id)
        );
        if (!trigger?.closest('.chat-func-bar')) {
            return;
        }
        event.stopPropagation();
        event.stopImmediatePropagation?.();
    }

    function installChatToolbarHoverBlocker() {
        for (const eventName of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter']) {
            document.addEventListener(eventName, handleChatToolbarHover, true);
        }
    }

    function normalizeUnreadCount(value) {
        const candidate = value && typeof value === 'object' && 'value' in value ? value.value : value;
        const count = Number(candidate);
        return Number.isSafeInteger(count) && count >= 0 ? count : null;
    }

    function getRecentContactUnreadCount(item, badge) {
        const values = [
            findVueValue(badge, ['props.count', 'ctx.count', 'proxy.count', 'vnode.props.count']),
            findVueValue(item, [
                'proxy.unreadCnt',
                'ctx.unreadCnt',
                'proxy.rCItemData.unreadCnt',
                'ctx.rCItemData.unreadCnt'
            ])
        ];
        const label = badge.closest('[aria-label*="未读"]')?.getAttribute('aria-label') || '';
        values.push(label.match(/(\d+)\s*条未读/)?.[1]);
        for (const value of values) {
            const count = normalizeUnreadCount(value);
            if (count !== null) {
                return count;
            }
        }
        return null;
    }

    function setUnreadBadgeText(badge, count, full) {
        const textElement = badge.querySelector('i') || badge;
        const content = full || count <= 99 ? String(count) : '99+';
        if (textElement.textContent !== content) {
            textElement.textContent = content;
        }
        const labelHost = badge.closest('[aria-label*="未读"]');
        const label = `${count}条未读`;
        if (labelHost && labelHost.getAttribute('aria-label') !== label) {
            labelHost.setAttribute('aria-label', label);
        }
    }

    function restoreFullUnreadCounts() {
        document.querySelectorAll('.q-badge-num.qqnt-toolbox-full-unread-count').forEach(badge => {
            const item = badge.closest('.recent-contact-item');
            const count = getRecentContactUnreadCount(item, badge) ??
                normalizeUnreadCount(badge.dataset.qqntToolboxUnreadCount);
            if (count !== null) {
                setUnreadBadgeText(badge, count, false);
            }
            badge.classList.remove('qqnt-toolbox-full-unread-count');
            delete badge.dataset.qqntToolboxUnreadCount;
        });
    }

    function applyFullUnreadCounts() {
        if (!isConfigEnabled('interfaceTweaks.showFullUnreadCount')) {
            restoreFullUnreadCounts();
            return;
        }
        document.querySelectorAll('.recent-contact-item').forEach(item => {
            const badge = item.querySelector('.summary-bubble .q-badge-num');
            if (!badge) {
                return;
            }
            const count = getRecentContactUnreadCount(item, badge);
            if (count === null || count <= 0) {
                return;
            }
            badge.dataset.qqntToolboxUnreadCount = String(count);
            badge.classList.add('qqnt-toolbox-full-unread-count');
            setUnreadBadgeText(badge, count, true);
        });
    }

    function scheduleUnreadCountRefresh() {
        if (unreadCountRefreshTimer) {
            return;
        }
        unreadCountRefreshTimer = window.setTimeout(() => {
            unreadCountRefreshTimer = 0;
            applyFullUnreadCounts();
        }, 40);
    }

    function syncUnreadCountObserver() {
        if (!isConfigEnabled('interfaceTweaks.showFullUnreadCount')) {
            unreadCountObserver?.disconnect();
            unreadCountObserver = null;
            unreadCountObservedRoot = null;
            restoreFullUnreadCounts();
            return;
        }
        const root = document.querySelector('.recent-contact-list--wrapper .viewport-list, .recent-contact .viewport-list');
        if (root !== unreadCountObservedRoot) {
            unreadCountObserver?.disconnect();
            unreadCountObservedRoot = root;
            unreadCountObserver = root ? new MutationObserver(scheduleUnreadCountRefresh) : null;
            unreadCountObserver?.observe(root, {
                childList: true,
                subtree: true,
                characterData: true,
                attributes: true,
                attributeFilter: ['aria-label']
            });
        }
        applyFullUnreadCounts();
    }

    function applyWindowShakeEntryGlyph(svg) {
        const namespace = 'http://www.w3.org/2000/svg';
        svg.replaceChildren();
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('aria-hidden', 'true');
        for (const data of ['m2 8 2 2-2 2 2 2-2 2', 'm22 8-2 2 2 2-2 2 2 2']) {
            const path = document.createElementNS(namespace, 'path');
            path.setAttribute('d', data);
            path.setAttribute('stroke', 'currentColor');
            path.setAttribute('stroke-width', '1.8');
            path.setAttribute('stroke-linecap', 'round');
            path.setAttribute('stroke-linejoin', 'round');
            svg.append(path);
        }
        const windowGlyph = document.createElementNS(namespace, 'rect');
        windowGlyph.setAttribute('x', '7');
        windowGlyph.setAttribute('y', '5');
        windowGlyph.setAttribute('width', '10');
        windowGlyph.setAttribute('height', '14');
        windowGlyph.setAttribute('rx', '2');
        windowGlyph.setAttribute('stroke', 'currentColor');
        windowGlyph.setAttribute('stroke-width', '1.8');
        svg.append(windowGlyph);
    }

    function getWindowShakePeer() {
        const context = getPokeChatContext(null);
        const peer = getPeerFromRecord(context.record || {});
        return !context.isTemporary && Number(peer?.chatType) === 1 && peer?.peerUid
            ? peer
            : null;
    }

    function removeWindowShakeToolbarEntries() {
        document.querySelectorAll('.' + WINDOW_SHAKE_ENTRY_CLASS).forEach(entry => entry.remove());
    }

    async function sendCurrentWindowShake(entry) {
        if (windowShakeSending) {
            return;
        }
        const peer = getWindowShakePeer();
        const sendWindowShake = getBridge()?.sendWindowShake;
        if (!peer || typeof sendWindowShake !== 'function') {
            return;
        }
        windowShakeSending = true;
        entry?.setAttribute('aria-disabled', 'true');
        try {
            const result = await sendWindowShake({ peer });
            if (result?.ok !== true) {
                recordRendererDiagnostic('window-shake.send-failed', {
                    reason: result?.reason || 'unknown'
                }, 'warn');
            }
        } catch (error) {
            recordRendererDiagnostic('window-shake.send-failed', {
                reason: error?.message || String(error)
            }, 'error');
        } finally {
            windowShakeSending = false;
            entry?.removeAttribute('aria-disabled');
        }
    }

    function syncWindowShakeToolbarEntry() {
        const toolbar = findNativeChatToolbar();
        const available = configReady &&
            isConfigEnabled('entertainment.sendWindowShake') &&
            Boolean(getWindowShakePeer()) &&
            Boolean(toolbar);
        if (!available) {
            removeWindowShakeToolbarEntries();
            return;
        }
        const entries = Array.from(document.querySelectorAll('.' + WINDOW_SHAKE_ENTRY_CLASS));
        const current = entries.find(entry => entry.parentElement === toolbar);
        entries.filter(entry => entry !== current).forEach(entry => entry.remove());
        if (current) {
            return;
        }
        const entry = createNativeChatToolbarEntry(toolbar, {
            className: WINDOW_SHAKE_ENTRY_CLASS,
            label: '发送窗口抖动',
            renderIcon: applyWindowShakeEntryGlyph
        });
        if (!entry) {
            return;
        }
        bindNativeChatToolbarAction(entry, () => sendCurrentWindowShake(entry));
        toolbar.append(entry);
    }

    function applyInterfaceTweaks() {
        if (!document.body) {
            return;
        }
        document.body.classList.toggle('qqnt-toolbox-hide-weather', isConfigEnabled('interfaceTweaks.hiddenWeatherBtn'));
        document.body.classList.toggle('qqnt-toolbox-hide-classic', isConfigEnabled('interfaceTweaks.hiddenClassicBtn'));
        document.body.classList.toggle('qqnt-toolbox-hide-update', isConfigEnabled('interfaceTweaks.hiddenUpdateBtnAndNotice'));
        document.body.classList.toggle('qqnt-toolbox-remove-vip-color', isConfigEnabled('interfaceTweaks.removeVipColor'));

        setSelectorHidden('.weather-widget', isConfigEnabled('interfaceTweaks.hiddenWeatherBtn'));
        setSelectorHidden('.window-control-area .narrow-toggler', isConfigEnabled('interfaceTweaks.hiddenClassicBtn'));
        applyLabeledControlVisibility([
            {
                labels: [text('\u5e2e\u52a9')],
                hidden: isConfigEnabled('interfaceTweaks.hiddenHelpBtn')
            },
            {
                labels: [text('\u9501\u5b9a')],
                hidden: isConfigEnabled('interfaceTweaks.hiddenLockBtn')
            },
            {
                labels: [text('\u9000\u51fa\u8d26\u53f7'), text('\u9000\u51fa\u767b\u5f55')],
                hidden: isConfigEnabled('interfaceTweaks.hiddenLogoutBtn')
            },
            {
                labels: [text('\u68c0\u67e5\u66f4\u65b0'), text('\u66f4\u65b0\u901a\u77e5')],
                hidden: isConfigEnabled('interfaceTweaks.hiddenUpdateBtnAndNotice')
            }
        ]);

        const controlWidth = document.querySelector('.window-control-area')?.offsetWidth;
        const topbarContent = document.querySelector('.topbar.container-topbar .topbar-content');
        // Efficiency view uses a short title-bar; classic view is a tall profile card and must not be padded.
        if (controlWidth && topbarContent && topbarContent.offsetHeight <= 64) {
            topbarContent.style.setProperty('padding-right', `${controlWidth - 10}px`);
        } else if (topbarContent) {
            topbarContent.style.removeProperty('padding-right');
        }
        syncUnreadCountObserver();
        syncActiveQrViewerButton();
        syncWindowShakeToolbarEntry();
        localStickerController?.sync();
        applySimplifyTweaks();
    }

    function scheduleInterfaceTweaksRefresh() {
        if (interfaceRefreshTimer) {
            return;
        }
        interfaceRefreshTimer = window.setTimeout(() => {
            interfaceRefreshTimer = 0;
            applyInterfaceTweaks();
            installReplyAtControl();
        }, 80);
    }

    function handleInterfaceTweaksMutations(mutations) {
        const menuSelector = [
            '.func-menu__item_wrap',
            '.q-context-menu',
            '.q-context-menu-item',
            '[class*="context-menu"]',
            '[role="menu"]',
            '[role="menuitem"]'
        ].join(',');
        const menuAdded = mutations.some(mutation => Array.from(mutation.addedNodes).some(node => {
            if (!(node instanceof Element)) {
                return false;
            }
            return node.matches(menuSelector) ||
                Boolean(node.querySelector(menuSelector)) ||
                Boolean(node.parentElement?.closest(menuSelector));
        }));
        if (!menuAdded) {
            scheduleInterfaceTweaksRefresh();
            return;
        }
        applyInterfaceTweaks();
        installReplyAtControl();
    }

    function installInterfaceTweaksObserver() {
        if (interfaceObserver || !document.body) {
            scheduleInterfaceTweaksRefresh();
            return;
        }
        interfaceObserver = new MutationObserver(handleInterfaceTweaksMutations);
        interfaceObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
        scheduleInterfaceTweaksRefresh();
    }

    function installReplyAtControl() {
        const editor = findProseMirrorEditor();
        if (editor) {
            if (installReplyAtInsertGuard(
                editor,
                () => isConfigEnabled('messageTweaks.removeReplyAt')
            )) {
                return;
            }
        }
        const ckeditor = document.querySelector(
            '.ck.ck-content.ck-editor__editable'
        )?.ckeditorInstance;
        if (ckeditor) {
            installCkeditorReplyAtGuard(
                ckeditor,
                () => isConfigEnabled('messageTweaks.removeReplyAt')
            );
        }
    }

    function getGoBackMainList() {
        return findVueValue(document.querySelector('.two-col-layout__aside .recent-contact .list-toggler'), [
            'proxy.goBackMainList',
            'ctx.goBackMainList'
        ]) || findVueValue(document.querySelector('.recent-contact-list--wrapper'), [
            'proxy.goBackMainList',
            'ctx.goBackMainList'
        ]);
    }

    function handleSideBackMouseUp(event) {
        if (event.button !== 3 || !isConfigEnabled('interfaceTweaks.goBackMainList')) {
            return;
        }
        const goBackMainList = getGoBackMainList();
        if (typeof goBackMainList !== 'function') {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        goBackMainList();
    }

    function handleRecentContactDragStart(event) {
        if (!isConfigEnabled('interfaceTweaks.preventRecentContactDrag')) {
            return;
        }
        const target = event.target instanceof Element ? event.target : null;
        const item = target?.closest('.recent-contact-item');
        if (!item?.closest('.recent-contact, .recent-contact-list--wrapper')) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
    }

    function handlePreventMessageDragPointerDown(event) {
        if (!isConfigEnabled('interfaceTweaks.preventMessageDrag') || !preventDragMouseButtons.has(event.buttons)) {
            preventDragActive = false;
            return;
        }
        const target = event.target instanceof Element ? event.target : null;
        const messageArea = target?.closest('.chat-msg-area, .message-panel, .ml-list');
        if (messageArea) {
            document.querySelector('.q-context-menu')?.remove();
        }
        preventDragActive = Boolean(target &&
            !target.closest('.message-content__wrapper') &&
            messageArea &&
            !target.closest('.v-scrollbar-track'));
    }

    function handlePreventMessageDragPointerUp(event) {
        if (event.buttons === 0) {
            preventDragActive = false;
        }
    }

    function handlePreventMessageDragMove(event) {
        if (!isConfigEnabled('interfaceTweaks.preventMessageDrag') || !preventDragActive || !preventDragMouseButtons.has(event.buttons)) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
    }

    function isImageViewerWindow() {
        return String(location.hash || '').toLowerCase().includes('#/image-viewer') ||
            Boolean(document.querySelector('.main-area.main-area--image, .main-area--image'));
    }

    function createQrCodeIcon() {
        const namespace = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(namespace, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.8');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        for (const value of [
            ['rect', { x: '3', y: '3', width: '5', height: '5', rx: '1' }],
            ['rect', { x: '16', y: '3', width: '5', height: '5', rx: '1' }],
            ['rect', { x: '3', y: '16', width: '5', height: '5', rx: '1' }],
            ['path', { d: 'M21 16h-3a2 2 0 0 0-2 2v3M21 21v.01M12 7v3a2 2 0 0 1-2 2H7M3 12h.01M12 3h.01M12 16v.01M16 12h1M21 12v.01M12 21v-1' }]
        ]) {
            const element = document.createElementNS(namespace, value[0]);
            for (const [name, attribute] of Object.entries(value[1])) {
                element.setAttribute(name, attribute);
            }
            svg.append(element);
        }
        return svg;
    }

    function createMessageImageIcon() {
        const namespace = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(namespace, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.7');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        const paths = [
            ['rect', { x: '3', y: '4', width: '18', height: '16', rx: '2' }],
            ['circle', { cx: '8.5', cy: '9.5', r: '1.5' }],
            ['path', { d: 'm3 17 5-5 4 4 2.5-2.5L21 20' }]
        ];
        for (const [tag, attributes] of paths) {
            const element = document.createElementNS(namespace, tag);
            for (const [name, value] of Object.entries(attributes)) {
                element.setAttribute(name, value);
            }
            svg.append(element);
        }
        return svg;
    }

    function getSourceEventPath(event, capturedPath = null) {
        if (Array.isArray(capturedPath) && capturedPath.length) {
            return capturedPath;
        }
        try {
            const path = Array.from(event?.composedPath?.() || []);
            if (path.length) {
                return path;
            }
        } catch {
        }
        return event?.target ? [event.target] : [];
    }

    function getQrImageSources(element, event = null, capturedPath = null) {
        const path = getSourceEventPath(event, capturedPath);
        const visual = path.find(item => item instanceof HTMLImageElement) ||
            (element instanceof HTMLImageElement ? element : element?.querySelector?.('img'));
        return Array.from(new Set([
            visual?.currentSrc,
            visual?.src,
            visual?.getAttribute?.('src'),
            visual?.getAttribute?.('data-src'),
            element?.getAttribute?.('src'),
            element?.getAttribute?.('data-src')
        ].map(normalizeText).filter(Boolean)));
    }

    function getQrLocalPath(value) {
        let source = normalizeText(value);
        if (!source) {
            return '';
        }
        if (/^appimg:\/\//i.test(source)) {
            source = source.replace(/^appimg:\/\/+?/i, '');
            try {
                source = decodeURIComponent(source);
            } catch {
            }
            if (/^\/[a-z]:[\\/]/i.test(source)) {
                source = source.slice(1);
            }
            return source;
        }
        return /^(?:file:|[a-z]:[\\/]|\/)/i.test(source) ? source : '';
    }

    function createQrScanPayload(event, target = null, capturedPath = null) {
        target ||= getSingleClickMediaTarget(event, capturedPath);
        if (!target || target.isVideo) {
            return null;
        }
        const item = target.inlineMedia || {};
        const sources = getQrImageSources(target.element, event, capturedPath);
        const candidatePaths = Array.from(new Set([
            item.filePath,
            ...sources.map(getQrLocalPath)
        ].map(normalizeText).filter(Boolean)));
        const sourceUrl = normalizeText(item.sourceUrl) ||
            sources.find(value => /^(?:https?|appimg|local|file):/i.test(value)) || '';
        if (!candidatePaths.length && !sourceUrl) {
            return null;
        }
        return {
            ...item,
            type: 'image',
            ...(candidatePaths[0] ? { filePath: candidatePaths[0] } : {}),
            ...(sourceUrl ? { sourceUrl } : {}),
            candidatePaths
        };
    }

    async function requestQrScan(payload) {
        const bridge = getBridge();
        const scanQrCode = bridge?.scanQrCode;
        if (!payload || typeof scanQrCode !== 'function' || qrScanInFlight) {
            return;
        }
        qrScanInFlight = true;
        document.getElementById(QR_VIEWER_BUTTON_ID)?.setAttribute('aria-busy', 'true');
        try {
            const result = await scanQrCode(payload);
            globalThis.qqntToolboxQrDialog?.show?.({
                infos: result?.infos,
                message: result?.message || (result?.ok === false ? '二维码识别失败' : ''),
                onOpen: info => bridge.qrResultAction?.({
                    type: 'open',
                    url: info.url
                }),
                onCopy: content => bridge.qrResultAction?.({
                    type: 'copy',
                    text: content
                })
            });
        } catch {
            globalThis.qqntToolboxQrDialog?.show?.({
                message: '二维码识别失败'
            });
        } finally {
            qrScanInFlight = false;
            document.getElementById(QR_VIEWER_BUTTON_ID)?.removeAttribute('aria-busy');
        }
    }

    function syncActiveQrViewerButton() {
        const existing = document.getElementById(QR_VIEWER_BUTTON_ID);
        if (!isConfigEnabled('interfaceTweaks.activeQrScan') || !isImageViewerWindow()) {
            existing?.remove();
            return;
        }
        const footer = document.querySelector('.main-area__footer');
        const nativeButton = footer?.querySelector(
            `.image-viewer__qrcode:not(#${QR_VIEWER_BUTTON_ID})`
        );
        if (nativeButton) {
            existing?.remove();
            return;
        }
        if (!footer || existing) {
            return;
        }
        const button = document.createElement('button');
        button.id = QR_VIEWER_BUTTON_ID;
        button.type = 'button';
        button.className = 'image-viewer__qrcode image-viewer__icon';
        button.setAttribute('aria-label', text('识别二维码'));
        button.append(createQrCodeIcon());
        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            const image = document.querySelector('.main-area__image');
            const payload = image && createQrScanPayload({
                target: image,
                composedPath: () => [image]
            }, {
                element: image,
                isVideo: false,
                inlineMedia: null
            });
            requestQrScan(payload);
        });
        footer.append(button);
    }

    function isNativeMediaViewerWindow() {
        const hash = String(location.hash || '').toLowerCase();
        return ['#/image-viewer', '#/video-viewer', '#/media-viewer'].some(route => hash.includes(route)) ||
            isImageViewerWindow() ||
            Boolean(document.querySelector([
                '.main-area--video',
                '[class*="media-viewer"]'
            ].join(',')));
    }

    function getVideoOpenControl(element) {
        const playControlSelector = [
            '.file-progress',
            'button',
            '[role="button"]',
            '[class~="play"]',
            '[class*="video-play"]',
            '[class*="play-btn"]',
            '[class*="play-button"]',
            '[class*="play-icon"]'
        ].join(',');
        const isUsableControl = control => {
            if (!(control instanceof Element) || !element.contains(control)) {
                return false;
            }
            const controlRect = control.getBoundingClientRect();
            const x = controlRect.left + controlRect.width / 2;
            const y = controlRect.top + controlRect.height / 2;
            if (controlRect.width <= 0 || controlRect.height <= 0 ||
                x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) {
                return false;
            }
            const hit = document.elementFromPoint(x, y);
            return hit === control || (hit instanceof Node && control.contains(hit));
        };
        const rect = element.getBoundingClientRect();
        const fileProgress = element.matches('.file-progress')
            ? element
            : element.querySelector('.file-progress');
        if (isUsableControl(fileProgress)) {
            return fileProgress;
        }
        const center = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        if (center instanceof Element && element.contains(center)) {
            const control = center.closest(playControlSelector);
            if (isUsableControl(control)) {
                return control;
            }
            return center;
        }
        return Array.from(element.querySelectorAll([
            '.file-progress',
            '[class~="play"]',
            '[class*="video-play"]',
            '[class*="play-btn"]',
            '[class*="play-button"]',
            '[class*="play-icon"]',
            'button[aria-label*="播放"]',
            '[role="button"][aria-label*="播放"]'
        ].join(','))).find(isUsableControl) || null;
    }

    function isPointInsideMediaElement(element, event) {
        if (!(element instanceof Element)) {
            return false;
        }
        const x = Number(event?.clientX);
        const y = Number(event?.clientY);
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            return false;
        }
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 &&
            x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    }

    function getClickedMediaElement(event, matchedElement, capturedPath = null) {
        if (!(matchedElement instanceof Element)) {
            return null;
        }
        const directSelectors = [
            '.pic-element',
            '.video-element',
            '.msg-preview--video',
            '.file-element'
        ].join(',');
        const candidates = [];
        for (const node of getSourceEventPath(event, capturedPath)) {
            if (node instanceof Element && node.matches(directSelectors) && matchedElement.contains(node)) {
                candidates.push(node);
            }
        }
        candidates.push(...matchedElement.querySelectorAll(directSelectors));
        const contentScope = matchedElement.closest('.message-content__wrapper') ||
            matchedElement.querySelector('.message-content__wrapper') ||
            matchedElement;
        candidates.push(...Array.from(contentScope.querySelectorAll('img, video, canvas')).filter(candidate =>
            !candidate.closest('.avatar, [class*="avatar"], [data-testid*="avatar"]')
        ));
        const unique = Array.from(new Set(candidates));
        return unique.find(candidate => isPointInsideMediaElement(candidate, event)) || null;
    }

    function isMarketFaceRecordElement(element) {
        return Boolean(element?.marketFaceElement) || Number(element?.elementType) === 11;
    }

    function getMarketFaceRecordData(element) {
        return element?.marketFaceElement || (Number(element?.elementType) === 11 ? element : null);
    }

    function isExcludedEmojiDomElement(element) {
        return element instanceof Element && Boolean(element.closest(EMOJI_DOM_EXCLUDED_SELECTOR));
    }

    function isEmojiVisualElement(element) {
        if (!(element instanceof Element) || isExcludedEmojiDomElement(element)) {
            return false;
        }
        if (['IMG', 'CANVAS', 'VIDEO'].includes(element.tagName)) {
            return true;
        }
        if (element.matches(EMOJI_DOM_ROOT_SELECTOR)) {
            return true;
        }
        try {
            return getComputedStyle(element).backgroundImage !== 'none';
        } catch {
            return false;
        }
    }

    function getEmojiVisualElement(root, event) {
        if (!(root instanceof Element) || isExcludedEmojiDomElement(root)) {
            return null;
        }
        const candidates = [];
        const path = event?.composedPath?.() || [];
        for (const item of path) {
            if (item instanceof Element && root.contains(item) &&
                ['IMG', 'CANVAS', 'VIDEO'].includes(item.tagName)) {
                candidates.push(item);
            }
        }
        candidates.push(...root.querySelectorAll('img, canvas, video'));
        const visual = Array.from(new Set(candidates)).find(candidate =>
            isPointInsideMediaElement(candidate, event) && !isExcludedEmojiDomElement(candidate)
        );
        if (visual) {
            return visual;
        }
        return isPointInsideMediaElement(root, event) && isEmojiVisualElement(root) ? root : null;
    }

    function getEmojiDomRoots(messageElement) {
        if (!(messageElement instanceof Element)) {
            return [];
        }
        const roots = [];
        if (messageElement.matches(EMOJI_DOM_ROOT_SELECTOR)) {
            roots.push(messageElement);
        }
        roots.push(...messageElement.querySelectorAll(EMOJI_DOM_ROOT_SELECTOR));
        const unique = Array.from(new Set(roots)).filter(root => !isExcludedEmojiDomElement(root));
        const nestedFiltered = unique.filter(root => !unique.some(other => other !== root && other.contains(root)));
        if (nestedFiltered.length) {
            return nestedFiltered;
        }
        const content = messageElement.querySelector('.message-content__wrapper, .message-content') || messageElement;
        return Array.from(content.querySelectorAll('img, canvas, video')).filter(candidate =>
            !candidate.closest(MESSAGE_MEDIA_SELECTOR) &&
            !isExcludedEmojiDomElement(candidate) &&
            isEmojiVisualElement(candidate)
        );
    }

    function getClickedEmojiDomRoot(event, messageElement, record) {
        const path = event?.composedPath?.() || [];
        const directRoot = path.find(item => item instanceof Element &&
            item.matches(EMOJI_DOM_ROOT_SELECTOR) &&
            messageElement.contains(item) &&
            !isExcludedEmojiDomElement(item) &&
            isPointInsideMediaElement(item, event));
        if (directRoot) {
            return directRoot;
        }
        const faces = Array.isArray(record?.elements)
            ? record.elements.filter(isMarketFaceRecordElement)
            : [];
        if (!faces.length) {
            return null;
        }
        const hasOrdinaryMedia = Array.isArray(record?.elements) && record.elements.some(element => {
            const kind = getRecordMediaKind(element);
            return ['image', 'video', 'image-file', 'video-file'].includes(kind);
        });
        if (hasOrdinaryMedia) {
            return null;
        }
        const roots = getEmojiDomRoots(messageElement);
        const clickedRoot = roots.find(root =>
            isPointInsideMediaElement(root, event) && !isExcludedEmojiDomElement(root)
        );
        if (clickedRoot && (faces.length === 1 || roots.length === faces.length)) {
            return clickedRoot;
        }
        if (faces.length !== 1) {
            return null;
        }
        const content = messageElement.querySelector('.message-content__wrapper, .message-content') || messageElement;
        const visual = Array.from(content.querySelectorAll('img, canvas, video')).find(candidate =>
            isPointInsideMediaElement(candidate, event) &&
            !candidate.closest(MESSAGE_MEDIA_SELECTOR) &&
            !isExcludedEmojiDomElement(candidate)
        );
        return visual && isEmojiVisualElement(visual) ? visual : null;
    }

    function getEmojiVisualSources(visual) {
        if (!(visual instanceof Element)) {
            return [];
        }
        const values = [
            visual.currentSrc,
            visual.src,
            visual.getAttribute('src'),
            visual.getAttribute('data-src'),
            visual.getAttribute('data-original'),
            visual.dataset?.src,
            visual.dataset?.original
        ];
        try {
            const background = getComputedStyle(visual).backgroundImage;
            const match = background.match(/url\((?:"|')?(.*?)(?:"|')?\)/i);
            if (match?.[1]) {
                values.push(match[1]);
            }
        } catch {
        }
        return Array.from(new Set(values.map(normalizeText).filter(Boolean)));
    }

    function getEmojiImageTarget(event) {
        if (!(event?.target instanceof Element)) {
            return null;
        }
        const messageElement = getMessageElementFromElement(event.target);
        if (!(messageElement instanceof Element)) {
            return null;
        }
        const record = findMessageRecordFromElement(messageElement) || findMessageRecordFromElement(event.target);
        const faces = Array.isArray(record?.elements)
            ? record.elements.filter(isMarketFaceRecordElement)
            : [];
        if (!faces.length) {
            return null;
        }
        const clickedRoot = getClickedEmojiDomRoot(event, messageElement, record);
        if (!(clickedRoot instanceof Element)) {
            return null;
        }
        const visual = getEmojiVisualElement(clickedRoot, event) || clickedRoot;
        if (!isEmojiVisualElement(visual) || isExcludedEmojiDomElement(visual)) {
            return null;
        }
        const roots = getEmojiDomRoots(messageElement);
        const renderedId = getMediaDomElementId(clickedRoot) || getMediaDomElementId(visual);
        let face = renderedId
            ? faces.find(element => normalizeText(element?.elementId) === renderedId)
            : null;
        if (!face) {
            const clickedIndex = roots.indexOf(clickedRoot);
            face = clickedIndex >= 0 ? (faces[clickedIndex] || faces[0]) : faces[0];
        }
        const data = getMarketFaceRecordData(face);
        if (!data) {
            return null;
        }
        return {
            visual,
            face: data,
            sources: [
                data.staticFacePath,
                data.dynamicFacePath,
                data.sourcePath,
                data.filePath,
                data.localPath,
                data.path,
                data.originImageUrl,
                data.emojiWebUrl,
                data.originUrl,
                data.url,
                ...getEmojiVisualSources(visual)
            ].map(normalizeText).filter(Boolean),
            name: normalizeText(data.faceName) || text('表情'),
            width: Number(data.imageWidth) || 0,
            height: Number(data.imageHeight) || 0
        };
    }

    function hasFileMediaExtension(element, extensions) {
        const file = element?.fileElement || element;
        const source = normalizeText(
            file?.fileName || file?.filePath || file?.sourcePath || file?.originPath || file?.localPath
        ).split(/[?#]/, 1)[0];
        const match = source.match(/\.([^.\\/]+)$/);
        return Boolean(match && extensions.has(match[1].toLowerCase()));
    }

    function getRecordMediaKind(element) {
        const elementType = Number(element?.elementType) || 0;
        if (elementType === 5 || element?.videoElement) {
            return 'video';
        }
        if (elementType === 2 || element?.picElement) {
            return 'image';
        }
        if (elementType === 3 || element?.fileElement) {
            if (hasFileMediaExtension(element, VIDEO_FILE_EXTENSIONS)) {
                return 'video-file';
            }
            if (hasFileMediaExtension(element, IMAGE_FILE_EXTENSIONS)) {
                return 'image-file';
            }
            return 'file';
        }
        return '';
    }

    function getRecordMediaValues(value) {
        if (typeof value === 'string') {
            return [normalizeText(value)].filter(Boolean);
        }
        if (value instanceof Map) {
            return Array.from(value.values()).flatMap(getRecordMediaValues);
        }
        if (Array.isArray(value)) {
            return value.flatMap(getRecordMediaValues);
        }
        if (value && typeof value === 'object') {
            return Object.values(value).flatMap(getRecordMediaValues);
        }
        return [];
    }

    function createInlineMediaOpenItem(record, recordElement, sourceIndex) {
        const kind = getRecordMediaKind(recordElement);
        const type = ['video', 'video-file'].includes(kind)
            ? 'video'
            : ['image', 'image-file'].includes(kind) ? 'image' : '';
        if (!type) {
            return null;
        }
        const media = recordElement?.videoElement || recordElement?.fileElement ||
            recordElement?.picElement || recordElement;
        const sourceValues = [
            media?.filePath,
            media?.sourcePath,
            media?.originPath,
            media?.localPath,
            media?.path
        ].flatMap(getRecordMediaValues);
        const resourcePattern = /^(?:https?|appimg|local|blob):/i;
        const filePath = sourceValues.find(value => !resourcePattern.test(value)) || '';
        const sourceUrl = sourceValues.find(value => resourcePattern.test(value)) || '';
        const previewSource = [
            media?.coverPath,
            media?.thumbPath,
            media?.picThumbPath
        ].flatMap(getRecordMediaValues)[0] || '';
        const peer = getPeerFromRecord(record);
        const identity = {
            chatType: Number(peer?.chatType || record?.chatType) || 0,
            peerUid: normalizeText(peer?.peerUid || record?.peerUid || record?.peer?.peerUid),
            msgId: normalizeText(record?.msgId),
            msgSeq: normalizeText(record?.msgSeq),
            msgTime: normalizeText(record?.msgTime),
            guildId: normalizeText(peer?.guildId || record?.guildId || record?.peer?.guildId),
            elementId: normalizeText(recordElement?.elementId)
        };
        const pendingFile = kind.endsWith('-file') && !filePath && !sourceUrl &&
            Boolean(identity.msgId && identity.elementId);
        if (!filePath && !sourceUrl && !pendingFile) {
            return null;
        }
        const item = {
            type,
            ...(filePath ? { filePath } : {}),
            ...(sourceUrl ? { sourceUrl } : {}),
            ...(previewSource ? { previewSource } : {}),
            fingerprint: normalizeText(
                media?.md5HexStr || media?.originImageMd5 || media?.videoMd5 || media?.fileMd5
            ).toLowerCase(),
            name: normalizeText(media?.fileName || media?.summary) ||
                filePath.split(/[\\/]/).pop() || (type === 'video' ? 'video.mp4' : 'image.png'),
            sourceIndex,
            identity,
            ...(Number(media?.fileSize) > 0 ? { fileSize: Number(media.fileSize) } : {}),
            ...(pendingFile ? { pendingFile: true } : {})
        };
        return item;
    }

    function getInlineMediaIdentityKey(item) {
        const identity = item?.identity || {};
        const msgId = normalizeText(identity.msgId);
        const elementId = normalizeText(identity.elementId);
        return msgId && elementId
            ? `${msgId}:${elementId}`
            : `${item?.type || ''}:${normalizeText(item?.filePath || item?.sourceUrl)}`;
    }

    function getForwardInlineMediaGallery(selectedItem) {
        const items = [];
        const seen = new Set();
        for (const messageElement of getVisibleMessageElements()) {
            const record = findMessageRecordFromElement(messageElement);
            const elements = Array.isArray(record?.elements) ? record.elements : [];
            elements.forEach((element, index) => {
                const item = createInlineMediaOpenItem(record, element, index);
                const key = item && getInlineMediaIdentityKey(item);
                if (item && key && !seen.has(key)) {
                    seen.add(key);
                    items.push(item);
                }
            });
        }
        const selectedKey = getInlineMediaIdentityKey(selectedItem);
        const index = items.findIndex(item => getInlineMediaIdentityKey(item) === selectedKey);
        return index >= 0 ? { items, index } : null;
    }

    function getMediaDomSelectorGroups(kind) {
        if (kind === 'video') {
            return [
                ['.video-element', '.msg-preview--video'],
                ['[class*="video-message"]']
            ];
        }
        if (kind === 'file') {
            return [
                ['.file-element'],
                ['[class*="file-message"]']
            ];
        }
        return [
            ['.pic-element'],
            ['.mix-message__container--pic']
        ];
    }

    function getMediaDomRoot(element, kind) {
        if (!(element instanceof Element)) {
            return null;
        }
        for (const selectors of getMediaDomSelectorGroups(kind)) {
            const selector = selectors.join(',');
            if (element.matches(selector)) {
                return element;
            }
            const root = element.closest(selector);
            if (root) {
                return root;
            }
        }
        return null;
    }

    function getMediaDomRoots(scope, kind) {
        if (!(scope instanceof Element)) {
            return [];
        }
        for (const selectors of getMediaDomSelectorGroups(kind)) {
            const selector = selectors.join(',');
            const roots = [];
            if (scope.matches(selector)) {
                roots.push(scope);
            }
            roots.push(...scope.querySelectorAll(selector));
            const unique = Array.from(new Set(roots));
            if (unique.length) {
                const replyScope = scope.closest('.reply-message__inner');
                const filtered = unique.filter(root => {
                    const rootReplyScope = root.closest('.reply-message__inner');
                    return !rootReplyScope || rootReplyScope === replyScope;
                });
                return filtered.length ? filtered : unique;
            }
        }
        return [];
    }

    function getMediaDomScope(element, messageElement) {
        return element?.closest?.(
            '.reply-message__inner, .message-content.mix-message__inner, .message-content__wrapper'
        ) || messageElement;
    }

    function getMediaDomElementId(element) {
        if (!(element instanceof Element)) {
            return '';
        }
        return normalizeText(
            element.dataset?.elementId ||
            element.getAttribute('data-element-id') ||
            element.getAttribute('data-elementid') ||
            element.getAttribute('element-id')
        );
    }

    function getClickedRecordMediaElement(record, item, renderedElement, kind, eventTarget) {
        const elements = Array.isArray(record?.elements) ? record.elements : [];
        const candidates = elements.filter(element => {
            const candidateKind = getRecordMediaKind(element);
            return kind === 'file'
                ? ['file', 'image-file', 'video-file'].includes(candidateKind)
                : candidateKind === kind;
        });
        if (!candidates.length) {
            return null;
        }
        const renderedId = getMediaDomElementId(eventTarget) ||
            getMediaDomElementId(renderedElement) ||
            getMediaDomElementId(item);
        if (renderedId) {
            const exact = candidates.find(element => normalizeText(element?.elementId) === renderedId);
            if (exact) {
                return exact;
            }
        }
        const messageElement = item?.closest?.('.message, .ml-item');
        const scope = getMediaDomScope(eventTarget || item, messageElement);
        const roots = getMediaDomRoots(scope, kind);
        const clickedRoot = getMediaDomRoot(eventTarget, kind) ||
            getMediaDomRoot(renderedElement || item, kind);
        const clickedIndex = clickedRoot ? roots.indexOf(clickedRoot) : -1;
        return clickedIndex >= 0 ? (candidates[clickedIndex] || candidates[0]) : candidates[0];
    }

    function getMarkdownMediaTarget(event, capturedPath = null) {
        const path = getSourceEventPath(event, capturedPath);
        const eventTarget = path.find(item => item instanceof Element) || event?.target;
        const messageElement = eventTarget instanceof Element
            ? getMessageElementFromElement(eventTarget)
            : null;
        if (!(messageElement instanceof Element)) {
            return null;
        }
        const record = findMessageRecordFromElement(messageElement) || findMessageRecordFromElement(eventTarget);
        const elements = Array.isArray(record?.elements) ? record.elements : [];
        const markdownElements = elements.filter(element => Boolean(element?.markdownElement));
        if (!markdownElements.length) {
            return null;
        }
        const excludedSelectors = [
            EMOJI_DOM_ROOT_SELECTOR,
            '.avatar',
            '[class*="avatar" i]',
            '.reply-message__inner',
            '[class*="reply-message" i]',
            '[class*="reaction" i]',
            '.q-context-menu'
        ];
        const visual = path.find(item =>
            item instanceof Element && item.tagName === 'IMG' &&
            messageElement.contains(item) &&
            !item.closest(excludedSelectors.join(','))
        );
        if (!(visual instanceof Element) || visual.tagName !== 'IMG') {
            return null;
        }
        if (!normalizeText(visual.currentSrc || visual.src || visual.getAttribute('src'))) {
            return null;
        }
        const renderedId = getMediaDomElementId(visual);
        const markdownElement = renderedId
            ? markdownElements.find(element => normalizeText(element?.elementId) === renderedId)
            : markdownElements.length === 1 ? markdownElements[0] : null;
        if (!markdownElement) {
            return null;
        }
        return {
            element: visual,
            isVideo: false,
            isFileMedia: false,
            source: 'markdown',
            openControl: visual
        };
    }
    function getSingleClickMediaTarget(event, capturedPath = null) {
        const path = getSourceEventPath(event, capturedPath);
        const eventTarget = path.find(item => item instanceof Element) || event?.target;
        for (const item of path) {
            if (!(item instanceof Element) || !item.matches(MESSAGE_MEDIA_SELECTOR)) {
                continue;
            }
            if (!item.closest('.message, .ml-item')) {
                continue;
            }
            const mediaElement = getClickedMediaElement(event, item, path);
            if (!mediaElement) {
                continue;
            }
            const record = findMessageRecordFromElement(mediaElement) || findMessageRecordFromElement(item);
            const elements = Array.isArray(record?.elements) ? record.elements : [];
            const videoElements = elements.filter(element =>
                Number(element?.elementType) === 5 || Boolean(element?.videoElement)
            );
            const imageElements = elements.filter(element =>
                Number(element?.elementType) === 2 || Boolean(element?.picElement)
            );
            const hasVideo = videoElements.length > 0;
            const hasImage = imageElements.length > 0;
            const videoFileElements = elements.filter(element =>
                (Number(element?.elementType) === 3 || Boolean(element?.fileElement)) &&
                hasFileMediaExtension(element, VIDEO_FILE_EXTENSIONS)
            );
            const imageFileElements = elements.filter(element =>
                (Number(element?.elementType) === 3 || Boolean(element?.fileElement)) &&
                hasFileMediaExtension(element, IMAGE_FILE_EXTENSIONS)
            );
            const hasVideoFile = videoFileElements.length > 0;
            const hasImageFile = imageFileElements.length > 0;
            const isFileMessage = item.matches('.file-element, [class*="file-message"]') ||
                mediaElement.matches('.file-element');
            const elementLooksLikeVideo = item.matches(
                '.video-element, .msg-preview--video, [class*="video-message"]'
            ) || mediaElement.matches('.video-element, .msg-preview--video, [class*="video-message"], video');
            const provisionalIsVideo = isFileMessage
                ? hasVideoFile && !hasImageFile
                : elementLooksLikeVideo || (hasVideo && !hasImage);
            const isVideo = provisionalIsVideo;
            const matchesRecord = isFileMessage
                ? hasVideoFile || hasImageFile
                : isVideo ? hasVideo : hasImage;
            let element;
            if (isFileMessage) {
                element = mediaElement.closest('.file-element') ||
                    mediaElement.closest('[class*="file-message"]') || mediaElement;
            } else if (isVideo) {
                element = mediaElement.closest('.video-element, .msg-preview--video') || mediaElement;
            } else {
                element = mediaElement.closest('.pic-element, .mix-message__container--pic') || mediaElement;
            }
            if (matchesRecord) {
                const mediaKind = isFileMessage ? 'file' : isVideo ? 'video' : 'image';
                const inlineElement = getClickedRecordMediaElement(record, mediaElement, element, mediaKind, eventTarget) ||
                    (isFileMessage
                        ? (provisionalIsVideo ? videoFileElements[0] : imageFileElements[0])
                        : isVideo ? videoElements[0] : imageElements[0]);
                const selectedKind = getRecordMediaKind(inlineElement);
                const isFileVideo = isFileMessage
                    ? selectedKind === 'video-file' || (!selectedKind && provisionalIsVideo)
                    : false;
                const isFileImage = isFileMessage && selectedKind === 'image-file';
                const resolvedIsVideo = isFileMessage ? isFileVideo : isVideo;
                return {
                    element,
                    isVideo: resolvedIsVideo,
                    isFileMedia: isFileVideo || isFileImage,
                    source: isFileMessage ? 'file-message' : 'message',
                    openControl: resolvedIsVideo || isFileMessage
                        ? getVideoOpenControl(element)
                        : element,
                    inlineMedia: createInlineMediaOpenItem(
                        record,
                        inlineElement,
                        elements.indexOf(inlineElement)
                    )
                };
            }
            return {
                element,
                isVideo: elementLooksLikeVideo,
                isFileMedia: isFileMessage,
                source: 'message-native',
                openControl: elementLooksLikeVideo
                    ? getVideoOpenControl(element)
                    : element,
                inlineMedia: null
            };
        }
        return getMarkdownMediaTarget(event, path);
    }

    function dispatchNativeMediaOpen(target, sourceEvent) {
        if ((target.isVideo || target.isFileMedia) && target.openControl) {
            const rect = target.openControl.getBoundingClientRect();
            const clientX = rect.left + rect.width / 2;
            const clientY = rect.top + rect.height / 2;
            const event = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                composed: true,
                view: window,
                button: 0,
                buttons: 0,
                clientX,
                clientY,
                screenX: sourceEvent.screenX + clientX - sourceEvent.clientX,
                screenY: sourceEvent.screenY + clientY - sourceEvent.clientY,
                detail: 1
            });
            nativeMediaDispatchEvents.add(event);
            target.openControl.dispatchEvent(event);
            return;
        }
        const activationTarget = sourceEvent.target instanceof Element &&
            target.element.contains(sourceEvent.target)
            ? sourceEvent.target
            : target.element;
        const eventOptions = {
            bubbles: true,
            cancelable: true,
            composed: true,
            view: window,
            button: 0,
            buttons: 0,
            clientX: sourceEvent.clientX,
            clientY: sourceEvent.clientY,
            screenX: sourceEvent.screenX,
            screenY: sourceEvent.screenY
        };
        const event = new MouseEvent('dblclick', { ...eventOptions, detail: 2 });
        nativeMediaDispatchEvents.add(event);
        activationTarget.dispatchEvent(event);
    }

    function stopMediaOpenEvent(event) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
    }

    async function openToolboxMediaTarget(target, sourceEvent) {
        let payload = {
            ...target.inlineMedia,
            source: target.source || 'message'
        };
        if (isForwardRecordWindow()) {
            const gallery = getForwardInlineMediaGallery(payload);
            if (gallery) {
                payload = { ...payload, gallery };
            }
        }
        let decision = null;
        try {
            decision = await getBridge()?.openMediaViewer?.(payload);
        } catch {
        }
        const handled = decision?.handled === true;
        if (!handled || decision?.activateNative === true) {
            dispatchNativeMediaOpen(target, sourceEvent);
        }
    }

    function handleEmojiImageClick(event) {
        if (!isConfigEnabled('interfaceTweaks.openEmojiAsImage') || event.button !== 0 ||
            isNativeMediaViewerWindow()) {
            return;
        }
        const target = getEmojiImageTarget(event);
        if (!target) {
            return;
        }
        const now = performance.now();
        if (now < emojiImageOpenUntil) {
            stopMediaOpenEvent(event);
            return;
        }
        emojiImageOpenUntil = now + 500;
        recordRendererDiagnostic('emoji-image.open-requested', {
            sourceCount: target.sources.length,
            name: target.name
        });
        stopMediaOpenEvent(event);
        queueMicrotask(() => {
            const face = target.face || {};
            const payload = {
                sources: target.sources,
                name: target.name,
                width: target.width,
                height: target.height,
                marketFace: {
                    emojiId: normalizeText(face.emojiId),
                    emojiPackageId: Number(face.emojiPackageId) || 0,
                    faceName: normalizeText(face.faceName),
                    key: normalizeText(face.key),
                    staticFacePath: normalizeText(face.staticFacePath),
                    dynamicFacePath: normalizeText(face.dynamicFacePath),
                    imageWidth: Number(face.imageWidth) || 0,
                    imageHeight: Number(face.imageHeight) || 0
                }
            };
            Promise.resolve(getBridge()?.openEmojiAsImage?.(payload)).catch(() => {});
        });
    }

    function handleSingleClickMedia(event) {
        if (nativeMediaDispatchEvents.has(event)) {
            nativeMediaDispatchEvents.delete(event);
            return;
        }
        const singleClickEnabled = isConfigEnabled('interfaceTweaks.singleClickMediaViewer');
        const inlineViewerEnabled = isConfigEnabled('interfaceTweaks.inlineMediaViewer');
        if (!singleClickEnabled || event.button !== 0 ||
            isNativeMediaViewerWindow()) {
            return;
        }
        const target = getSingleClickMediaTarget(event);
        if (!target) {
            return;
        }
        const openToolboxViewer = inlineViewerEnabled && Boolean(target.inlineMedia);
        recordRendererDiagnostic('media.open-requested', {
            gesture: 'single-click',
            viewer: openToolboxViewer ? 'telegram' : 'native',
            mediaType: target.isVideo ? 'video' : 'image',
            source: target.source || 'message'
        });
        stopMediaOpenEvent(event);
        queueMicrotask(() => openToolboxViewer
            ? openToolboxMediaTarget(target, event)
            : dispatchNativeMediaOpen(target, event));
    }

    function isImageAllInViewport() {
        const viewer = document.querySelector('.main-area.main-area--image.vue-component, .main-area.main-area--image');
        const value = findVueValue(viewer, [
            'proxy.isImageAllInViewport',
            'ctx.isImageAllInViewport'
        ]);
        return (value && typeof value === 'object' && 'value' in value ? value.value : value) === true;
    }

    function handleImageViewerPointerDown(event) {
        if (!isConfigEnabled('interfaceTweaks.imageViewerOptimization') || !isImageViewerWindow()) {
            imageViewerDrag = null;
            return;
        }
        if (event.buttons === 1) {
            imageViewerDrag = {
                distance: 0,
                screenX: window.screenX,
                screenY: window.screenY,
                outerWidth: window.outerWidth,
                outerHeight: window.outerHeight
            };
        } else {
            imageViewerDrag = null;
        }
    }

    function handleImageViewerPointerMove(event) {
        if (!imageViewerDrag || !isConfigEnabled('interfaceTweaks.imageViewerOptimization') || !isImageViewerWindow() || event.buttons !== 1) {
            return;
        }
        imageViewerDrag.distance += Math.abs(event.movementX) + Math.abs(event.movementY);
        if (!isImageAllInViewport() || document.querySelector('embed')) {
            return;
        }
        imageViewerDrag.screenX += event.movementX;
        imageViewerDrag.screenY += event.movementY;
        try {
            window.moveTo(imageViewerDrag.screenX, imageViewerDrag.screenY);
            if (window.devicePixelRatio !== 1) {
                window.resizeTo(imageViewerDrag.outerWidth, imageViewerDrag.outerHeight);
            }
            event.preventDefault();
            event.stopPropagation();
        } catch {
        }
    }

    function handleImageViewerPointerUp(event) {
        if (!imageViewerDrag || !isConfigEnabled('interfaceTweaks.imageViewerOptimization') || !isImageViewerWindow()) {
            imageViewerDrag = null;
            return;
        }
        const distance = imageViewerDrag.distance;
        const target = event.target instanceof Element ? event.target : null;
        imageViewerDrag = null;
        if (event.button !== 0 || distance >= 2 || document.querySelector('.q-context-menu, embed')) {
            return;
        }
        if (!target?.closest('.main-area__content')) {
            return;
        }
        const closeButton = document.querySelector('div[aria-label="\u5173\u95ed"], button[aria-label="\u5173\u95ed"], [aria-label="Close"]');
        closeButton?.click?.();
    }

    function getRecallMark(record) {
        return record?.qqnt_toolbox_recall || null;
    }

    function getRecallOperatorName(mark) {
        return normalizeText(mark?.operatorRemark || mark?.operatorMemRemark || mark?.operatorNick) || text('\u5bf9\u65b9');
    }

    function formatRecallTime(value) {
        const timestamp = Number(value);
        if (!timestamp) {
            return '';
        }
        const date = new Date(timestamp > 100000000000 ? timestamp : timestamp * 1000);
        if (Number.isNaN(date.getTime())) {
            return '';
        }
        return date.toLocaleString('zh-CN', {
            hour12: false,
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function isNoSeqMessage(record) {
        if (Number(record?.sendStatus) !== SEND_STATUS_SUCCESS_NO_SEQ || Number(record?.msgType) === MSG_TYPE_GRAY_TIPS) {
            return false;
        }
        return !(Array.isArray(record?.elements) && record.elements.some(element => element?.grayTipElement));
    }

    function getMessageBadgeTarget(messageElement, record) {
        const wrapper = messageElement.querySelector('.message-content__wrapper');
        const pttBubble = wrapper?.querySelector(
            '.ptt-message__container.ptt-message > .ptt-message__inner > .ptt-element'
        );
        if (pttBubble) {
            return pttBubble;
        }
        const elementTypes = new Set((Array.isArray(record?.elements) ? record.elements : [])
            .map(element => Number(element?.elementType)));
        const selectors = [];
        if (elementTypes.has(4)) {
            selectors.push('.ptt-message__container');
        }
        if (elementTypes.has(2)) {
            selectors.push('.pic-element', '.message-content.mix-message__inner .pic-element', '.mix-message__container--pic');
        }
        if (elementTypes.has(5)) {
            selectors.push('.video-element', '[class*="video-message"]');
        }
        if (elementTypes.has(3)) {
            selectors.push('.file-element', '[class*="file-message"]');
        }
        selectors.push(
            '.msg-content-container',
            '.mix-message__container',
            '.message-content:is(.mix-message__inner, .reply-message__inner)',
            '.message-content'
        );
        for (const selector of selectors) {
            const target = wrapper?.querySelector(selector) || messageElement.querySelector(selector);
            if (target) {
                return target;
            }
        }
        return wrapper || messageElement;
    }

    function isCompositeMediaRecord(record) {
        const elements = Array.isArray(record?.elements) ? record.elements.filter(Boolean) : [];
        return elements.length > 1 && elements.some(element =>
            [2, 3, 4, 5].includes(Number(element?.elementType)) ||
            Boolean(element?.picElement) ||
            Boolean(element?.fileElement) ||
            Boolean(element?.pttElement) ||
            Boolean(element?.videoElement)
        );
    }

    function getRepeatButtonTarget(messageElement, record) {
        if (!isCompositeMediaRecord(record)) {
            return getMessageBadgeTarget(messageElement, record);
        }
        const wrapper = messageElement.querySelector('.message-content__wrapper');
        const selectors = [
            '.mix-message__container',
            '.message-content.mix-message__inner',
            '.msg-content-container',
            '.message-content'
        ];
        for (const selector of selectors) {
            const target = wrapper?.querySelector(selector) || messageElement.querySelector(selector);
            if (target) {
                return target;
            }
        }
        return wrapper || messageElement;
    }

    function getMessageLayoutHost(messageElement) {
        return messageElement.querySelector('.message-container') ||
            messageElement.querySelector('.message-content__wrapper') ||
            messageElement;
    }

    function positionMessageBadge(badge, host, target, slot) {
        const hostRect = host.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        if (!hostRect.width || !hostRect.height || !targetRect.width || !targetRect.height) {
            badge.style.removeProperty('top');
            badge.style.removeProperty('left');
            badge.style.removeProperty('right');
            return;
        }
        badge.style.top = `${Math.round(targetRect.top - hostRect.top - 5)}px`;
        badge.style.left = `${Math.round(targetRect.right - hostRect.left - 9 - slot * 17)}px`;
        badge.style.right = 'auto';
    }

    function positionRecallOutline(outline, host, target) {
        const hostRect = host.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        if (!hostRect.width || !hostRect.height || !targetRect.width || !targetRect.height) {
            outline.style.removeProperty('top');
            outline.style.removeProperty('left');
            outline.style.removeProperty('width');
            outline.style.removeProperty('height');
            return;
        }
        const offset = 2;
        outline.style.top = `${Math.round(targetRect.top - hostRect.top - offset)}px`;
        outline.style.left = `${Math.round(targetRect.left - hostRect.left - offset)}px`;
        outline.style.width = `${Math.round(targetRect.width + offset * 2)}px`;
        outline.style.height = `${Math.round(targetRect.height + offset * 2)}px`;
        const borderRadius = getComputedStyle(target).borderRadius;
        outline.style.borderRadius = borderRadius && borderRadius !== '0px' ? borderRadius : '8px';
    }

    function setMessageBadge(messageElement, className, visible, title) {
        let badge = messageElement.querySelector(`:scope .${className}`);
        if (!visible) {
            badge?.remove();
            return null;
        }
        if (!badge) {
            badge = createElement('span');
        }
        badge.classList.add('qqnt-toolbox-status-badge', className);
        badge.title = title;
        badge.setAttribute('role', 'img');
        badge.setAttribute('aria-label', title);
        return badge;
    }

    function setRecallOutline(messageElement, visible, title) {
        let outline = messageElement.querySelector(':scope .qqnt-toolbox-recall-outline');
        if (!visible) {
            outline?.remove();
            return null;
        }
        if (!outline) {
            outline = createElement('span', 'qqnt-toolbox-recall-outline');
        }
        outline.title = title;
        outline.setAttribute('aria-hidden', 'true');
        return outline;
    }

    function upsertMessageBadges(messageElement, record) {
        applyPokeRecallNotice(messageElement, record);
        const mark = getRecallMark(record);
        const titleParts = [text('\u8be5\u6d88\u606f\u5df2\u88ab'), getRecallOperatorName(mark), text('\u64a4\u56de'), formatRecallTime(mark?.recallTime)].filter(Boolean);
        const recallTitle = titleParts.join(' ');
        const recallEnabled = isConfigEnabled('preventRecall.enabled') && Boolean(mark);
        const markerStyle = currentConfig.preventRecall.markerStyle;
        const recallBadge = setMessageBadge(
            messageElement,
            'qqnt-toolbox-recall-badge',
            recallEnabled && markerStyle === 'badge',
            recallTitle
        );
        const recallOutline = setRecallOutline(
            messageElement,
            recallEnabled && markerStyle === 'outline',
            recallTitle
        );
        const noSeqTitle = text('这条消息可能未成功发送（NoSeq）');
        const noSeqBadge = setMessageBadge(
            messageElement,
            'qqnt-toolbox-noseq-badge',
            isConfigEnabled('messageTweaks.promptNoSeq') && isNoSeqMessage(record),
            noSeqTitle
        );
        const badges = [recallBadge, noSeqBadge].filter(Boolean);
        const anchors = messageElement.querySelectorAll('[data-qqnt-toolbox-status-anchor="true"]');
        if (!badges.length && !recallOutline) {
            anchors.forEach(anchor => anchor.removeAttribute('data-qqnt-toolbox-status-anchor'));
            messageBadgeResizeObserver?.unobserve(messageElement);
            return;
        }
        const target = getRepeatButtonTarget(messageElement, record);
        const host = getMessageLayoutHost(messageElement);
        anchors.forEach(anchor => {
            if (anchor !== host) {
                anchor.removeAttribute('data-qqnt-toolbox-status-anchor');
            }
        });
        if (recallOutline) {
            if (recallOutline.parentElement !== host) {
                host.appendChild(recallOutline);
            }
            positionRecallOutline(recallOutline, host, target);
        }
        for (const [slot, badge] of badges.entries()) {
            if (badge.parentElement !== host) {
                host.appendChild(badge);
            }
            positionMessageBadge(badge, host, target, slot);
        }
        host.dataset.qqntToolboxStatusAnchor = 'true';
        messageBadgeResizeObserver?.observe(messageElement);
    }

    function updateMessageBadgeTheme() {
        if (!document.body) {
            return;
        }
        if (!isConfigEnabled('preventRecall.customColor')) {
            document.body.style.removeProperty('--qqnt-toolbox-recall-color');
            return;
        }
        document.body.style.setProperty(
            '--qqnt-toolbox-recall-color',
            matchMedia('(prefers-color-scheme: dark)').matches
                ? currentConfig.preventRecall.customTextColor.dark
                : currentConfig.preventRecall.customTextColor.light
        );
    }

    function processMessageBadgeElements(messageElements) {
        for (const messageElement of messageElements) {
            if (!(messageElement instanceof Element) || !messageElement.isConnected) {
                continue;
            }
            const record = findMessageRecordFromElement(messageElement);
            upsertMessageBadges(messageElement, record);
        }
    }

    function getAllMessageElements() {
        const messages = new Set();
        document.querySelectorAll('.message, .ml-item').forEach(element => {
            const messageElement = getMessageElementFromElement(element);
            if (messageElement) {
                messages.add(messageElement);
            }
        });
        return messages;
    }

    function refreshMessageBadges() {
        if (!document.body) {
            return;
        }
        updateMessageBadgeTheme();
        processMessageBadgeElements(getAllMessageElements());
    }

    function scheduleMessageBadgeRefresh(force = false) {
        if (!force && !isMessageBadgeObserverNeeded()) {
            return;
        }
        if (messageBadgeRefreshTimer) {
            return;
        }
        messageBadgeRefreshTimer = window.setTimeout(() => {
            messageBadgeRefreshTimer = 0;
            refreshMessageBadges();
        }, 100);
    }

    function addMessageBadgeCandidate(messages, node, includeDescendants = true) {
        const element = node instanceof Element ? node : node?.parentElement;
        if (!element) {
            return;
        }
        const direct = getMessageElementFromElement(element);
        if (direct) {
            messages.add(direct);
        }
        if (!includeDescendants) {
            return;
        }
        element.querySelectorAll?.('.message, .ml-item').forEach(candidate => {
            const messageElement = getMessageElementFromElement(candidate);
            if (messageElement) {
                messages.add(messageElement);
            }
        });
    }

    function unobserveRemovedMessageBadges(node) {
        if (!(node instanceof Element)) {
            return;
        }
        const messages = new Set();
        addMessageBadgeCandidate(messages, node);
        messages.forEach(message => messageBadgeResizeObserver?.unobserve(message));
    }

    function handleMessageBadgeMutations(mutations) {
        if (!isMessageBadgeObserverNeeded()) {
            return;
        }
        const messages = new Set();
        for (const mutation of mutations) {
            addMessageBadgeCandidate(messages, mutation.target, false);
            mutation.addedNodes.forEach(node => addMessageBadgeCandidate(messages, node));
            mutation.removedNodes.forEach(unobserveRemovedMessageBadges);
        }
        processMessageBadgeElements(messages);
    }

    function isMessageBadgeObserverNeeded() {
        return isConfigEnabled('preventRecall.enabled') ||
            isConfigEnabled('messageTweaks.promptNoSeq') ||
            recalledPokeMessageIds.size > 0;
    }

    function disconnectMessageBadgeObservers() {
        messageBadgeObserver?.disconnect();
        messageBadgeObserver = null;
        messageBadgeResizeObserver?.disconnect();
        messageBadgeResizeObserver = null;
    }

    function syncMessageBadgeObserver(fullRefresh = false) {
        if (!document.body) {
            return;
        }
        updateMessageBadgeTheme();
        if (!isMessageBadgeObserverNeeded()) {
            window.clearTimeout(messageBadgeRefreshTimer);
            messageBadgeRefreshTimer = 0;
            disconnectMessageBadgeObservers();
            if (document.querySelector('.qqnt-toolbox-status-badge, [data-qqnt-toolbox-status-anchor="true"]')) {
                refreshMessageBadges();
            }
            return;
        }
        if (!messageBadgeObserver) {
            messageBadgeObserver = new MutationObserver(handleMessageBadgeMutations);
            messageBadgeObserver.observe(document.body, {
                childList: true,
                subtree: true
            });
        }
        if (!messageBadgeResizeObserver && typeof ResizeObserver === 'function') {
            messageBadgeResizeObserver = new ResizeObserver(entries => {
                processMessageBadgeElements(entries.map(entry => entry.target));
            });
        }
        if (fullRefresh) {
            scheduleMessageBadgeRefresh(true);
        }
    }

    function installMessageBadgeObserver() {
        syncMessageBadgeObserver(true);
    }

    function normalizeText(value) {
        const content = String(value ?? '').trim();
        return content && content !== 'undefined' && content !== 'null' && content !== '0' ? content : '';
    }

    function getVueInstances(element) {
        const instances = [];
        const seen = new Set();
        for (const item of element?.__VUE__ || []) {
            if (item && !seen.has(item)) {
                seen.add(item);
                instances.push(item);
            }
        }
        if (element?.__vueParentComponent && !seen.has(element.__vueParentComponent)) {
            instances.push(element.__vueParentComponent);
        }
        return instances;
    }

    function findVueValue(element, paths) {
        for (const instance of getVueInstances(element)) {
            for (const path of paths) {
                const value = getByPath(instance, path);
                if (value !== undefined && value !== null) {
                    return value;
                }
            }
        }
        return undefined;
    }

    function isMsgRecord(value) {
        return Boolean(value && typeof value === 'object' && (value.msgId || value.msgSeq) && Array.isArray(value.elements));
    }

    function findMsgRecordInValue(value, depth = 0, seen = new WeakSet()) {
        if (!value || depth > 4) {
            return null;
        }
        if (typeof value !== 'object') {
            return null;
        }
        if (seen.has(value)) {
            return null;
        }
        seen.add(value);
        if (isMsgRecord(value)) {
            return value;
        }
        if (value instanceof Element || value instanceof Uint8Array || value instanceof Map) {
            return null;
        }
        for (const key of ['props', 'setupState', 'ctx', 'proxy', 'msgRecord', 'message', 'record', 'msg']) {
            const found = findMsgRecordInValue(value[key], depth + 1, seen);
            if (found) {
                return found;
            }
        }
        return null;
    }

    function findMessageRecordFromElement(element) {
        const start = element?.closest?.('.message.vue-component') ||
            element?.closest?.('.ml-item') ||
            element?.closest?.('.message') ||
            element?.closest?.('[id]');
        const candidates = [];
        for (let node = element; node && node !== document.body; node = node.parentElement) {
            candidates.push(node);
            if (node === start) {
                break;
            }
        }
        if (start) {
            candidates.push(start, ...Array.from(start.querySelectorAll?.('*') || []).slice(0, 80));
        }
        for (const candidate of candidates) {
            const direct = findVueValue(candidate, [
                'props.msgRecord',
                'ctx.msgRecord',
                'proxy.msgRecord',
                'props.message',
                'ctx.message',
                'proxy.message'
            ]);
            if (isMsgRecord(direct)) {
                return direct;
            }
            for (const instance of getVueInstances(candidate)) {
                const found = findMsgRecordInValue(instance);
                if (found) {
                    return found;
                }
            }
        }
        return null;
    }

    function getCurrentAioData() {
        return findVueValue(document.querySelector('.aio.vue-component'), ['proxy.commonAioStore.curAioData', 'ctx.commonAioStore.curAioData']) ||
            findVueValue(document.querySelector('.aio'), ['proxy.commonAioStore.curAioData', 'ctx.commonAioStore.curAioData']);
    }

    function isSearchChatRecordWindow() {
        return location.hash === '#/record' || location.hash.startsWith('#/record?');
    }

    function isForwardRecordWindow() {
        return location.hash.startsWith('#/forward/');
    }

    function handleForwardOpenIntent(event) {
        if (event.button !== 0 || !isFeatureEnabled('interfaceTweaks.singleForwardViewer')) {
            return;
        }
        const target = event.target instanceof Element ? event.target : null;
        const messageElement = getMessageElementFromElement(target);
        if (!messageElement || target.closest('.plus-one-btn')) {
            return;
        }
        const record = findMessageRecordFromElement(messageElement);
        if (!record?.elements?.some(element => Boolean(element?.multiForwardMsgElement))) {
            return;
        }
        getBridge()?.markForwardOpenIntent?.();
    }

    function getForwardRouteContext() {
        const prefix = '#/forward/';
        if (!location.hash.startsWith(prefix)) {
            return null;
        }
        try {
            const value = JSON.parse(decodeURIComponent(location.hash.slice(prefix.length)));
            const rootMsg = value?.rootMsg;
            const msgId = normalizeText(rootMsg?.msgId);
            const chatType = Number(rootMsg?.chatType);
            const peerUid = normalizeText(rootMsg?.peerUid);
            if (!msgId || !chatType || !peerUid) {
                return null;
            }
            return {
                rootMsg: {
                    msgId,
                    chatType,
                    peerUid,
                    guildId: normalizeText(rootMsg?.guildId)
                }
            };
        } catch {
            return null;
        }
    }

    function normalizeUin(value) {
        const content = String(value ?? '').trim();
        return /^\d+$/.test(content) && content !== '0' ? content : '';
    }

    function getStructuredValue(value, key) {
        if (value instanceof Map) {
            return value.get(key);
        }
        return value && typeof value === 'object' ? value[key] : undefined;
    }

    function getPokeRecordEvent(record) {
        for (const element of Array.isArray(record?.elements) ? record.elements : []) {
            const tip = element?.grayTipElement?.jsonGrayTipElement;
            if (String(tip?.busiId || '') !== '1061') {
                continue;
            }
            const xmlParams = tip?.xmlToJsonParam;
            const params = getStructuredValue(xmlParams, 'templParam');
            return {
                initiatorUin: normalizeUin(getStructuredValue(params, 'uin_str1')),
                targetUin: normalizeUin(getStructuredValue(params, 'uin_str2')),
                businessId: normalizeText(tip?.busiId || getStructuredValue(xmlParams, 'busiId')),
                businessType: normalizeText(getStructuredValue(xmlParams, 'busiType')),
                tipsSeqId: normalizeText(getStructuredValue(xmlParams, 'seqId'))
            };
        }
        return null;
    }

    function applyPokeRecallNotice(messageElement, record) {
        const msgId = normalizeText(record?.msgId);
        if (!msgId || !recalledPokeMessageIds.has(msgId) || !(messageElement instanceof Element)) {
            return false;
        }
        const target = messageElement.querySelector('.gray-tip-content') ||
            getMessageBadgeTarget(messageElement, record);
        if (!target || target.dataset.qqntToolboxPokeRecalled === msgId) {
            return Boolean(target);
        }
        target.replaceChildren(document.createTextNode(POKE_RECALL_NOTICE));
        target.dataset.qqntToolboxPokeRecalled = msgId;
        target.setAttribute('aria-label', POKE_RECALL_NOTICE);
        return true;
    }

    function markPokeRecalled(messageElement, record) {
        const msgId = normalizeText(record?.msgId);
        if (!msgId) {
            return;
        }
        recalledPokeMessageIds.add(msgId);
        syncMessageBadgeObserver();
        applyPokeRecallNotice(messageElement, record);
    }

    function getPokeRecordOwnership(record) {
        if (recalledPokeMessageIds.has(normalizeText(record?.msgId))) {
            return 'recalled';
        }
        const event = getPokeRecordEvent(record);
        if (!event?.initiatorUin) {
            return 'not-poke';
        }
        const selfUin = registerPokeAccountFromPage(true);
        if (selfUin) {
            return event.initiatorUin === selfUin ? 'own' : 'other';
        }
        if (Number(record?.sendType) === 1) {
            return 'own';
        }
        if (Number(record?.sendType) === 2) {
            return 'other';
        }
        return 'unknown';
    }

    function createPokeRecallPayload(record) {
        const pokeEvent = getPokeRecordEvent(record);
        if (!pokeEvent) {
            return null;
        }
        const selfUin = registerPokeAccountFromPage(true) ||
            (Number(record?.sendType) === 1 ? pokeEvent.initiatorUin : '');
        return {
            selfUin,
            recall: {
                initiatorUin: pokeEvent.initiatorUin,
                targetUin: pokeEvent.targetUin,
                chatType: Number(record?.chatType),
                peerUin: normalizeText(record?.peerUin || record?.peerUid),
                msgType: pokeEvent.businessType || normalizeText(record?.subMsgType),
                msgSeq: normalizeText(record?.msgSeq),
                msgTime: normalizeText(record?.msgTime),
                msgUid: normalizeText(record?.msgRandom),
                msgId: normalizeText(record?.msgId),
                businessId: pokeEvent.businessId,
                tipsSeqId: pokeEvent.tipsSeqId
            }
        };
    }

    function supportsNativeNudge() {
        const actual = (String(window.LiteLoader?.package?.qqnt?.version || '').match(/\d+/g) || [])
            .slice(0, 3)
            .map(Number);
        const required = [9, 9, 32];
        if (actual.length < required.length) {
            return false;
        }
        for (let index = 0; index < required.length; index++) {
            if (actual[index] !== required[index]) {
                return actual[index] > required[index];
            }
        }
        return true;
    }

    function findSelfUinFromPage() {
        const paths = [
            'proxy.selfUin',
            'ctx.selfUin',
            'proxy.authData.uin',
            'ctx.authData.uin',
            'proxy.commonAioStore.authData.uin',
            'ctx.commonAioStore.authData.uin',
            'proxy.aioStore.authData.uin',
            'ctx.aioStore.authData.uin'
        ];
        for (const root of [document.querySelector('.aio.vue-component'), document.querySelector('.aio')]) {
            const selfUin = normalizeUin(findVueValue(root, paths));
            if (selfUin) {
                return selfUin;
            }
        }
        for (const messageElement of getVisibleMessageElements()) {
            const record = findMessageRecordFromElement(messageElement);
            if (Number(record?.sendType) === 1) {
                const selfUin = normalizeUin(record?.senderUin);
                if (selfUin) {
                    return selfUin;
                }
            }
        }
        return '';
    }

    function registerPokeAccountFromPage(force = false) {
        const now = Date.now();
        if (!force && now - lastPokeAccountProbeAt < 2000) {
            return registeredPokeAccountUin;
        }
        lastPokeAccountProbeAt = now;
        const selfUin = findSelfUinFromPage();
        const accountChanged = Boolean(selfUin && selfUin !== registeredPokeAccountUin);
        if (selfUin) {
            registeredPokeAccountUin = selfUin;
        }
        const shouldSync = accountChanged || !registeredPokeAccountUin || now - lastPokeAccountSyncAt >= 30000;
        if (shouldSync && !pokeAccountRegistration) {
            lastPokeAccountSyncAt = now;
            pokeAccountRegistration = Promise.resolve(getBridge()?.registerPokeAccount?.(selfUin || ''))
                .then(value => {
                    const registered = normalizeUin(value);
                    if (registered) {
                        registeredPokeAccountUin = registered;
                        rememberActiveRepeatPeer();
                    }
                })
                .catch(() => {})
                .finally(() => {
                    pokeAccountRegistration = null;
                });
        }
        return registeredPokeAccountUin;
    }

    function getPokeAvatarFromEvent(event) {
        const path = event?.composedPath?.() || [event?.target];
        for (const item of path) {
            if (!(item instanceof Element) || !item.matches([
                '.avatar-span .avatar',
                '.avatar.message-container__avatar',
                '[class*="avatar" i]',
                '[data-testid*="avatar" i]',
                '[data-type*="avatar" i]'
            ].join(','))) {
                continue;
            }
            if (findMessageRecordFromElement(item)) {
                return item;
            }
        }
        return null;
    }

    function getPokeChatContext(avatar) {
        const record = findMessageRecordFromElement(avatar);
        const aioData = getCurrentAioData() || {};
        const header = aioData.header || {};
        const chatTypes = [
            aioData.chatType,
            aioData.type,
            aioData.aioType,
            aioData.peer?.chatType,
            aioData.contact?.chatType,
            header.chatType,
            header.type,
            header.peer?.chatType,
            header.contact?.chatType,
            record?.chatType,
            record?.peer?.chatType
        ].map(Number).filter(value => Number.isFinite(value) && value > 0);
        return {
            record,
            aioData,
            header,
            chatType: chatTypes[0] || 0,
            isTemporary: chatTypes.some(value => TEMP_POKE_CHAT_TYPES.has(value))
        };
    }

    function getPokePayload(avatar, context = getPokeChatContext(avatar)) {
        const { record, aioData, header, chatType, isTemporary } = context;
        if (isTemporary) {
            return null;
        }
        const peerUid = normalizeText(
            record?.peerUid ||
            record?.peer?.peerUid ||
            aioData.peerUid ||
            aioData.peer?.peerUid ||
            header.peerUid ||
            header.uid
        );
        const peerUin = [
            record?.peerUin,
            record?.peer?.peerUin,
            record?.peerUid,
            aioData.peerUin,
            aioData.peer?.peerUin,
            aioData.peerUid,
            header.uin,
            header.peerUin,
            header.uid,
            header.peerUid
        ].map(normalizeUin).find(Boolean) || '';
        if (chatType === 2) {
            const targetUin = normalizeUin(record?.senderUin || record?.sender?.uin);
            const groupUin = peerUin || normalizeUin(peerUid);
            return targetUin && groupUin ? { chatType, targetUin, groupUin, peerUid: groupUin } : null;
        }
        if (chatType === 1) {
            const targetUin = normalizeUin(record?.senderUin || record?.sender?.uin) || peerUin;
            return targetUin ? { chatType, targetUin, groupUin: '', peerUid } : null;
        }
        return null;
    }

    function stopAvatarEvent(event) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
    }

    function animatePokedAvatar(avatar) {
        if (!(avatar instanceof Element) || !avatar.isConnected) {
            return;
        }
        pokeAvatarAnimations.get(avatar)?.cancel();
        const animation = avatar.animate([
            { transform: 'translateX(0) rotate(0deg)' },
            { transform: 'translateX(-5px) rotate(-5deg)', offset: .14 },
            { transform: 'translateX(5px) rotate(4deg)', offset: .28 },
            { transform: 'translateX(-4px) rotate(-3deg)', offset: .42 },
            { transform: 'translateX(4px) rotate(3deg)', offset: .58 },
            { transform: 'translateX(-2px) rotate(-2deg)', offset: .72 },
            { transform: 'translateX(2px) rotate(1deg)', offset: .86 },
            { transform: 'translateX(0) rotate(0deg)' }
        ], {
            duration: 460,
            easing: 'cubic-bezier(.36, .07, .19, .97)',
            composite: 'add'
        });
        pokeAvatarAnimations.set(avatar, animation);
        const clearAnimation = () => {
            if (pokeAvatarAnimations.get(avatar) === animation) {
                pokeAvatarAnimations.delete(avatar);
            }
        };
        animation.addEventListener('finish', clearAnimation, { once: true });
        animation.addEventListener('cancel', clearAnimation, { once: true });
    }

    function sendAvatarPoke(payload, avatar, source = 'double-click') {
        const request = {
            ...(payload || { chatType: 0, targetUin: '', groupUin: '' }),
            selfUin: registerPokeAccountFromPage(true),
            source
        };
        Promise.resolve(getBridge()?.sendPoke?.(request)).then(result => {
            if (result?.ok === true) {
                animatePokedAvatar(avatar);
            }
        }).catch(() => {});
    }

    function handleAvatarPointerDown(event) {
        if (!isFeatureEnabled('entertainment.doubleClickAvatarPoke') || event.button !== 0) {
            pendingAvatarPoke = null;
            return;
        }
        const now = performance.now();
        const pending = pendingAvatarPoke;
        const avatar = getPokeAvatarFromEvent(event);
        if (!avatar) {
            pendingAvatarPoke = null;
            return;
        }
        const context = getPokeChatContext(avatar);
        if (context.isTemporary) {
            stopAvatarEvent(event);
            suppressAvatarClicksUntil = now + 650;
            pendingAvatarPoke = null;
            return;
        }
        const payload = getPokePayload(avatar, context);
        if (!payload) {
            pendingAvatarPoke = null;
            return;
        }
        const isSecondPress = pending && pending.avatar === avatar && now - pending.time <= 480 &&
            Math.hypot(event.clientX - pending.x, event.clientY - pending.y) <= 20;
        if (isSecondPress) {
            stopAvatarEvent(event);
            suppressAvatarClicksUntil = now + 650;
            pendingAvatarPoke = null;
            sendAvatarPoke(pending.payload, pending.avatar);
            return;
        }

        stopAvatarEvent(event);
        suppressAvatarClicksUntil = now + 650;
        const next = {
            time: now,
            x: event.clientX,
            y: event.clientY,
            avatar,
            payload
        };
        pendingAvatarPoke = next;
        window.setTimeout(() => {
            if (pendingAvatarPoke === next) {
                pendingAvatarPoke = null;
            }
        }, 500);
    }

    function suppressAvatarClick(event) {
        if (performance.now() <= suppressAvatarClicksUntil) {
            stopAvatarEvent(event);
        }
    }

    function handleAvatarDoubleClick(event) {
        if (!isFeatureEnabled('entertainment.doubleClickAvatarPoke') || event.button !== 0) {
            return;
        }
        if (performance.now() <= suppressAvatarClicksUntil) {
            stopAvatarEvent(event);
            return;
        }
        const avatar = getPokeAvatarFromEvent(event);
        if (!avatar) {
            return;
        }
        const context = getPokeChatContext(avatar);
        if (context.isTemporary) {
            stopAvatarEvent(event);
            suppressAvatarClicksUntil = performance.now() + 650;
            pendingAvatarPoke = null;
            return;
        }
        const payload = getPokePayload(avatar, context);
        if (!payload) {
            return;
        }
        stopAvatarEvent(event);
        suppressAvatarClicksUntil = performance.now() + 650;
        pendingAvatarPoke = null;
        sendAvatarPoke(payload, avatar);
    }

    function installPokeInteractions() {
        document.addEventListener('pointerdown', handleAvatarPointerDown, true);
        document.addEventListener('click', suppressAvatarClick, true);
        document.addEventListener('dblclick', handleAvatarDoubleClick, true);
        registerPokeAccountFromPage(true);
    }

    function getPeerFromRecord(record) {
        const aioData = getCurrentAioData() || {};
        const header = aioData.header || {};
        const chatType = Number(record?.chatType || aioData.chatType || header.chatType || 0);
        const peerUid = normalizeText(
            record?.peerUid ||
            record?.peer?.peerUid ||
            aioData.peerUid ||
            header.uid ||
            header.peerUid ||
            aioData.peer?.peerUid
        );
        if (!chatType || !peerUid) {
            return null;
        }
        return {
            chatType,
            peerUid,
            peerUin: normalizeUin(
                record?.peerUin ||
                record?.peer?.peerUin ||
                aioData.peerUin ||
                aioData.peer?.peerUin ||
                header.peerUin ||
                header.uin
            ),
            guildId: normalizeText(record?.guildId || aioData.guildId || header.guildId)
        };
    }

    function getCurrentRecallPeerLabel(peer) {
        const aioData = getCurrentAioData() || {};
        const header = aioData.header || {};
        const elementLabel = normalizeText(document.querySelector(
            '.aio .chat-header__contact-name, .aio .panel-header__title [class*="contact-name"]'
        )?.textContent);
        const dataLabel = [
            header.remark,
            header.name,
            header.nick,
            header.nickName,
            header.groupName,
            header.contactName,
            aioData.remark,
            aioData.name,
            aioData.nick,
            aioData.nickName,
            aioData.groupName,
            aioData.peer?.remark,
            aioData.peer?.name,
            aioData.peer?.nick,
            aioData.contact?.remark,
            aioData.contact?.name,
            aioData.contact?.nick
        ].map(normalizeText).find(Boolean);
        return elementLabel || dataLabel || peer?.label || '';
    }

    function getActiveRepeatPeerStorageKey() {
        const selfUin = registeredPokeAccountUin || registerPokeAccountFromPage(true);
        return selfUin ? `${ACTIVE_REPEAT_PEER_KEY_PREFIX}:${selfUin}` : '';
    }

    function rememberActiveRepeatPeer() {
        if (isSearchChatRecordWindow() || isForwardRecordWindow() ||
            !document.querySelector('.aio.vue-component, .aio')) {
            return;
        }
        const storageKey = getActiveRepeatPeerStorageKey();
        const peer = getPeerFromRecord({});
        if (!storageKey || !peer) {
            return;
        }
        const rememberedPeer = {
            ...peer,
            label: getCurrentRecallPeerLabel(peer)
        };
        const signature = `${storageKey}:${peer.chatType}:${peer.peerUid}:${peer.guildId}:${rememberedPeer.label}`;
        if (signature === activeRepeatPeerSignature) {
            return;
        }
        activeRepeatPeerSignature = signature;
        try {
            localStorage.setItem(storageKey, JSON.stringify(rememberedPeer));
        } catch {
        }
    }

    function getActiveRepeatPeer() {
        const storageKey = getActiveRepeatPeerStorageKey();
        if (!storageKey) {
            return null;
        }
        try {
            const peer = JSON.parse(localStorage.getItem(storageKey) || 'null');
            const chatType = Number(peer?.chatType);
            const peerUid = normalizeText(peer?.peerUid);
            if (!chatType || !peerUid) {
                return null;
            }
            return {
                chatType,
                peerUid,
                peerUin: normalizeUin(peer?.peerUin),
                guildId: normalizeText(peer?.guildId),
                label: normalizeText(peer?.label)
            };
        } catch {
            return null;
        }
    }

    function cloneRepeatPayloadValue(value, depth = 0, seen = new WeakMap()) {
        if (value === null || value === undefined || depth > 12 || typeof value !== 'object') {
            return typeof value === 'function' ? undefined : value;
        }
        if (value instanceof Node) {
            return undefined;
        }
        if (value instanceof Uint8Array) {
            return new Uint8Array(value);
        }
        if (seen.has(value)) {
            return seen.get(value);
        }
        if (value instanceof Map) {
            const map = new Map();
            seen.set(value, map);
            for (const [key, item] of value) {
                map.set(key, cloneRepeatPayloadValue(item, depth + 1, seen));
            }
            return map;
        }
        if (Array.isArray(value)) {
            const array = [];
            seen.set(value, array);
            for (const item of value) {
                array.push(cloneRepeatPayloadValue(item, depth + 1, seen));
            }
            return array;
        }
        const object = {};
        seen.set(value, object);
        try {
            for (const [key, item] of Object.entries(value)) {
                if (typeof item !== 'function') {
                    object[key] = cloneRepeatPayloadValue(item, depth + 1, seen);
                }
            }
        } catch {
            return object;
        }
        return object;
    }

    function buildRepeatPayload(record) {
        const msgId = normalizeText(record?.msgId);
        const sourcePeer = getPeerFromRecord(record);
        if (!msgId || !sourcePeer) {
            return null;
        }
        const payload = {
            msgId,
            peer: sourcePeer
        };
        if (!isForwardRecordWindow()) {
            return payload;
        }
        const destinationPeer = getActiveRepeatPeer();
        const elements = cloneRepeatPayloadValue(record?.elements);
        if (!destinationPeer || !Array.isArray(elements) || !elements.length) {
            return null;
        }
        payload.destinationPeer = destinationPeer;
        payload.recordSource = 'forward-detail';
        payload.forwardContext = getForwardRouteContext();
        payload.record = {
            msgId,
            chatType: Number(record?.chatType || sourcePeer.chatType),
            peerUid: normalizeText(record?.peerUid || record?.peer?.peerUid || sourcePeer.peerUid),
            guildId: normalizeText(record?.guildId || record?.peer?.guildId || sourcePeer.guildId),
            msgSeq: normalizeText(record?.msgSeq),
            msgTime: normalizeText(record?.msgTime),
            msgRandom: normalizeText(record?.msgRandom),
            senderUid: normalizeText(record?.senderUid),
            elements
        };
        return payload;
    }

    function debugRepeatFailure(error) {
        if (isConfigEnabled('debug.enabled')) {
            console.warn('[QQNT Toolbox] Repeat failed:', error);
        }
    }

    function getRecordDiagnosticSummary(record) {
        const elements = Array.isArray(record?.elements) ? record.elements.filter(Boolean) : [];
        return {
            elementTypes: Array.from(new Set(elements.map(element => Number(element?.elementType) || 0))),
            elementCount: elements.length,
            composite: elements.length > 1,
            source: isForwardRecordWindow() ? 'forward-detail' : 'chat'
        };
    }

    async function repeatRecord(record) {
        if (!isFeatureEnabled('repeatMessage.enabled')) {
            return;
        }
        const bridge = getBridge();
        const payload = buildRepeatPayload(record);
        if (!bridge?.repeatMessage || !payload) {
            const error = new Error('The repeat request could not be built.');
            recordRendererDiagnostic('repeat.rejected', {
                ...getRecordDiagnosticSummary(record),
                reason: !bridge?.repeatMessage ? 'bridge-unavailable' : 'payload-unavailable'
            }, 'warn');
            debugRepeatFailure(error);
            return;
        }
        recordRendererDiagnostic('repeat.requested', getRecordDiagnosticSummary(record));
        try {
            await bridge.repeatMessage(payload);
        } catch (error) {
            recordRendererDiagnostic('repeat.bridge-failed', {
                ...getRecordDiagnosticSummary(record),
                errorName: error?.name || 'Error',
                errorMessage: String(error?.message || error || '')
            }, 'error');
            debugRepeatFailure(error);
        }
    }

    function isRepeatableRecord(record) {
        return Boolean(normalizeText(record?.msgId) && Array.isArray(record?.elements) && record.elements.length > 0);
    }

    function shouldUseSideRepeat() {
        return !isSearchChatRecordWindow() &&
            isFeatureEnabled('repeatMessage.enabled') &&
            !isFeatureEnabled('repeatMessage.showInContextMenu');
    }

    function shouldUseContextRepeat() {
        return !isSearchChatRecordWindow() &&
            isFeatureEnabled('repeatMessage.enabled') &&
            isFeatureEnabled('repeatMessage.showInContextMenu');
    }

    function getMessageElementFromElement(element) {
        const vueMessage = element?.closest?.('.message.vue-component');
        if (vueMessage) {
            return vueMessage;
        }
        const item = element?.closest?.('.ml-item');
        if (item) {
            return item.querySelector?.('.message.vue-component') || item.querySelector?.('.message') || item;
        }
        const message = element?.closest?.('.message');
        return message?.closest?.('.message.vue-component') || message || null;
    }

    function getMessageContextTargetFromEvent(event) {
        for (const item of event?.composedPath?.() || []) {
            if (!(item instanceof Element)) {
                continue;
            }
            const messageElement = getMessageElementFromElement(item);
            if (messageElement && findMessageRecordFromElement(messageElement)) {
                return messageElement;
            }
        }
        return null;
    }

    function getMessageImageScope(element) {
        const selector = [
            '.chat-msg-area',
            '.chat-record-list',
            '.msg-record-container',
            '.record-msg-panel',
            '.message-panel'
        ].join(',');
        const direct = element?.closest?.(selector);
        if (direct) {
            return direct;
        }

        const anchorRect = element?.getBoundingClientRect?.();
        for (let ancestor = element?.parentElement, depth = 0;
            ancestor && ancestor !== document.body && depth < 10;
            ancestor = ancestor.parentElement, depth += 1) {
            const candidates = Array.from(ancestor.querySelectorAll?.(selector) || [])
                .filter(candidate => {
                    const rect = candidate.getBoundingClientRect();
                    return rect.width > 120 && rect.height > 80;
                });
            if (!candidates.length) {
                continue;
            }
            candidates.sort((left, right) => {
                const leftRect = left.getBoundingClientRect();
                const rightRect = right.getBoundingClientRect();
                const score = rect => anchorRect
                    ? Math.abs(rect.bottom - anchorRect.top) -
                        Math.max(0, Math.min(rect.right, anchorRect.right) - Math.max(rect.left, anchorRect.left))
                    : -rect.width * rect.height;
                return score(leftRect) - score(rightRect);
            });
            return candidates[0];
        }
        return document;
    }

    function getMessageImageRecordKey(record) {
        return normalizeText(record?.msgId) || [
            record?.chatType,
            record?.peerUid,
            record?.msgSeq,
            record?.msgTime,
            record?.senderUid
        ].map(normalizeText).join(':');
    }

    function getMessageImageFileNameMetadata(message, record) {
        const metadata = getMessageImageSenderMetadata(message, record);
        if (metadata.nickname || !metadata.qqNumber) {
            return metadata;
        }
        const peer = getPeerFromRecord(record);
        if (Number(peer?.chatType) !== 1) {
            return metadata;
        }
        const peerUin = normalizeUin(peer?.peerUin || peer?.peerUid);
        if (peerUin && metadata.qqNumber === peerUin) {
            metadata.nickname = getCurrentRecallPeerLabel(peer);
        }
        return metadata;
    }

    function getMessageImageGroupMetadata(_message, record) {
        const peer = getPeerFromRecord(record);
        if (Number(peer?.chatType) !== 2) {
            return {};
        }
        return {
            groupNumber: normalizeUin(
                record?.groupUin || record?.peerUin || record?.peer?.peerUin || peer.peerUin || peer.peerUid
            ),
            groupName: [
                record?.groupName,
                record?.peerName,
                record?.peer?.name,
                getCurrentRecallPeerLabel(peer)
            ].map(normalizeText).find(Boolean) || ''
        };
    }

    function getVisibleMessageElements() {
        const seen = new Set();
        const messages = [];
        document.querySelectorAll('.message, .ml-item').forEach(element => {
            const messageElement = getMessageElementFromElement(element);
            if (!messageElement || seen.has(messageElement)) {
                return;
            }
            seen.add(messageElement);
            messages.push(messageElement);
        });
        return messages;
    }

    function getMessageImageController() {
        if (!messageImageController) {
            messageImageController = createMessageImageController({
                isEnabled: () => isConfigEnabled('messageTweaks.messageToImage'),
                includeBackground: () => isConfigEnabled('messageTweaks.messageToImageIncludeBackground'),
                includeBackgroundWhitespace: () =>
                    isConfigEnabled('messageTweaks.messageToImageIncludeBackgroundWhitespace'),
                messageOnly: () => isConfigEnabled('messageTweaks.messageToImageOnlyMessage'),
                getSenderMetadata: getMessageImageFileNameMetadata,
                getGroupMetadata: getMessageImageGroupMetadata,
                getMessageElement: getMessageElementFromElement,
                getMessageRecord: findMessageRecordFromElement,
                getRecordKey: getMessageImageRecordKey,
                getMessageScope: getMessageImageScope,
                loadRenderer: async () => {
                    if (typeof window.html2canvas === 'function') {
                        return window.html2canvas;
                    }
                    const bridge = getBridge();
                    if (typeof bridge?.loadMessageImageRenderer !== 'function') {
                        throw new Error('消息转图片加载接口不可用');
                    }
                    const result = await bridge.loadMessageImageRenderer();
                    if (!result?.ok) {
                        throw new Error(result?.message || '消息转图片组件加载失败');
                    }
                    if (typeof window.html2canvas !== 'function') {
                        throw new Error('消息转图片组件未正确加载');
                    }
                    return window.html2canvas;
                },
                save: async payload => {
                    const bridge = getBridge();
                    if (typeof bridge?.saveMessageImage !== 'function') {
                        return { ok: false, reason: 'bridge-unavailable', message: '消息转图片接口不可用' };
                    }
                    const result = await bridge.saveMessageImage(payload);
                    recordRendererDiagnostic('message-image.completed', {
                        ok: result?.ok === true,
                        count: Number(payload?.count) || 0,
                        copied: result?.copied === true,
                        reason: result?.reason || ''
                    }, result?.ok ? 'info' : 'warn');
                    return result;
                },
                onDiagnostic: (event, details) => recordRendererDiagnostic(event, details, 'info'),
                onError: error => {
                    recordRendererDiagnostic('message-image.failed', {
                        reason: error?.message || String(error)
                    }, 'error');
                    if (isConfigEnabled('debug.enabled')) {
                        console.warn('[QQNT Toolbox] Message image failed:', error);
                    }
                }
            });
        }
        return messageImageController;
    }

    function renderSingleMessageImage(messageElement) {
        return getMessageImageController().renderSingle(messageElement);
    }

    function removeRepeatSlot(slot) {
        const messageElement = getMessageElementFromElement(slot);
        const host = slot.parentElement;
        window.clearTimeout(Number(slot.dataset.armedTimer || 0));
        slot.remove();
        if (host && !host.querySelector('.qqnt-toolbox-repeat-slot')) {
            host.removeAttribute('data-qqnt-toolbox-repeat-anchor');
            if (messageElement) {
                repeatResizeObserver?.unobserve(messageElement);
            }
        }
    }

    function removeSideRepeatEntrypoints(root = document) {
        root.querySelectorAll?.('.qqnt-toolbox-repeat-slot').forEach(removeRepeatSlot);
    }

    function updateRepeatModeClass() {
        const sideRepeat = shouldUseSideRepeat();
        const contextRepeat = shouldUseContextRepeat();
        document.body?.classList.toggle('qqnt-toolbox-search-record', isSearchChatRecordWindow());
        document.body?.classList.toggle('qqnt-toolbox-side-repeat', sideRepeat);
        document.body?.classList.toggle('qqnt-toolbox-context-repeat', contextRepeat);
    }

    function getNativePlusOneTemplate() {
        const selector = '.plus-one-btn:not(.qqnt-toolbox-repeat-slot):not(.qqnt-toolbox-repeat-menu-plus-one)';
        return document.querySelector(`.message-content__wrapper > ${selector}`) || document.querySelector(`.message ${selector}`) || document.querySelector(selector);
    }

    function createQqPlusOneIcon() {
        const namespace = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(namespace, 'svg');
        for (const [name, value] of Object.entries({
            width: '16',
            height: '16',
            viewBox: '1 1 26 26',
            fill: 'none'
        })) {
            svg.setAttribute(name, value);
        }
        const circle = document.createElementNS(namespace, 'circle');
        for (const [name, value] of Object.entries({
            cx: '14',
            cy: '14',
            r: '11.25',
            stroke: 'var(--brand_standard)',
            'stroke-width': '1.5'
        })) {
            circle.setAttribute(name, value);
        }
        const paths = [
            'M6.81348 14.7051V13.3447H14.2168V14.7051H6.81348ZM9.83496 17.7402V10.3096H11.1953V17.7402H9.83496Z',
            'M17.4727 18V9.71484H17.3633L14.8818 11.4854V9.98145L17.4795 8.13574H19.0107V18H17.4727Z'
        ];
        svg.append(circle, ...paths.map(data => {
            const path = document.createElementNS(namespace, 'path');
            path.setAttribute('d', data);
            path.setAttribute('fill', 'var(--brand_standard)');
            return path;
        }));
        return svg;
    }

    function createNativePlusOneButton(template = getNativePlusOneTemplate()) {
        const button = template?.cloneNode(true) || document.createElement('div');
        const icon = template?.querySelector('svg')?.cloneNode(true) || createQqPlusOneIcon();
        button.removeAttribute('id');
        button.removeAttribute('data-event');
        button.replaceChildren(icon);
        button.classList.add('plus-one-btn', 'no-copy');
        button.classList.remove('qqnt-toolbox-repeat-slot', 'qqnt-toolbox-repeat-menu-plus-one');
        if (button instanceof HTMLButtonElement) {
            button.type = 'button';
        } else {
            button.setAttribute('role', 'button');
            button.setAttribute('tabindex', '0');
        }
        button.removeAttribute('title');
        button.setAttribute('aria-label', text('\u590d\u8bfb'));
        return button;
    }

    function createSideRepeatButton(record, template = null) {
        const button = createNativePlusOneButton(template || undefined);
        button.classList.add('qqnt-toolbox-repeat-slot');
        button.dataset.msgId = normalizeText(record?.msgId);
        button.setAttribute('role', 'button');
        button.setAttribute('tabindex', '-1');
        repeatButtonRecords.set(button, record);
        return button;
    }

    function positionSideRepeatButton(button, messageElement, record) {
        const target = getRepeatButtonTarget(messageElement, record);
        const host = getMessageLayoutHost(messageElement);
        const hostRect = host.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const buttonWidth = button.getBoundingClientRect().width || 26;
        if (!hostRect.width || !hostRect.height || !targetRect.width || !targetRect.height) {
            return;
        }
        const avatar = messageElement.querySelector('.avatar-span') ||
            messageElement.querySelector('.avatar.message-container__avatar');
        const avatarRect = avatar?.getBoundingClientRect();
        const outgoing = avatarRect?.width
            ? avatarRect.left + avatarRect.width / 2 > targetRect.left + targetRect.width / 2
            : Number(record?.sendType) === 1;
        const gap = 8;
        const left = outgoing
            ? targetRect.left - hostRect.left - buttonWidth - gap
            : targetRect.right - hostRect.left + gap;
        button.style.top = `${Math.round(targetRect.top - hostRect.top + targetRect.height / 2)}px`;
        button.style.left = `${Math.round(left)}px`;
        button.style.right = 'auto';
        button.style.bottom = 'auto';
        host.dataset.qqntToolboxRepeatAnchor = 'true';
    }

    function getRepeatButtonFromEvent(event) {
        const button = event.target?.closest?.('.qqnt-toolbox-repeat-slot');
        return button && !button.closest(`#${PANEL_ID}`) ? button : null;
    }

    function triggerRepeatFromButton(button, record) {
        if (!isRepeatableRecord(record)) {
            return;
        }
        if (!isFeatureEnabled('repeatMessage.doubleClick')) {
            repeatRecord(record);
            return;
        }
        if (button.dataset.armed === 'true') {
            window.clearTimeout(Number(button.dataset.armedTimer || 0));
            button.dataset.armed = 'false';
            button.dataset.armedTimer = '';
            repeatRecord(record);
            return;
        }
        button.dataset.armed = 'true';
        const timer = window.setTimeout(() => {
            button.dataset.armed = 'false';
            button.dataset.armedTimer = '';
        }, 500);
        button.dataset.armedTimer = String(timer);
    }

    function handleRepeatButtonEvent(button, record, event) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
        if (event.type === 'pointerdown') {
            triggerRepeatFromButton(button, record);
        }
    }

    function handleRepeatPlusOneEvent(event) {
        if (!shouldUseSideRepeat()) {
            return;
        }
        const button = getRepeatButtonFromEvent(event);
        if (!button) {
            return;
        }
        if (event.type !== 'pointerdown') {
            handleRepeatButtonEvent(button, null, event);
            return;
        }
        const record = findMessageRecordFromElement(button) || repeatButtonRecords.get(button);
        handleRepeatButtonEvent(button, record, event);
    }

    function handleRepeatMessagePointerOver(event) {
        if (!shouldUseSideRepeat()) {
            return;
        }
        const target = event.target instanceof Element ? event.target : null;
        const messageElement = target && getMessageElementFromElement(target);
        const relatedTarget = event.relatedTarget instanceof Element ? event.relatedTarget : null;
        if (messageElement?.querySelector('.qqnt-toolbox-repeat-slot') &&
            getMessageElementFromElement(relatedTarget) === messageElement) {
            return;
        }
        const record = messageElement && findMessageRecordFromElement(messageElement);
        if (messageElement && isRepeatableRecord(record)) {
            ensureSideRepeatEntrypoint(messageElement, record);
        }
    }

    function ensureSideRepeatEntrypoint(messageElement, record) {
        const msgId = normalizeText(record?.msgId);
        const wrapper = messageElement.querySelector('.message-content__wrapper');
        const existing = messageElement.querySelector('.qqnt-toolbox-repeat-slot');
        if (!shouldUseSideRepeat() || !isRepeatableRecord(record)) {
            if (existing) {
                removeRepeatSlot(existing);
            }
            return;
        }
        if (existing?.dataset.msgId === msgId) {
            repeatButtonRecords.set(existing, record);
            positionSideRepeatButton(existing, messageElement, record);
            repeatResizeObserver?.observe(messageElement);
            return;
        }
        if (existing) {
            removeRepeatSlot(existing);
        }
        if (!wrapper) {
            return;
        }
        const nativePlusOne = wrapper.querySelector(':scope > .plus-one-btn:not(.qqnt-toolbox-repeat-slot):not(.qqnt-toolbox-repeat-menu-plus-one)');
        const button = createSideRepeatButton(record, nativePlusOne);
        getMessageLayoutHost(messageElement).append(button);
        positionSideRepeatButton(button, messageElement, record);
        repeatResizeObserver?.observe(messageElement);
    }

    function refreshRepeatEntrypoints() {
        rememberActiveRepeatPeer();
        updateRepeatModeClass();
        if (!shouldUseSideRepeat()) {
            removeSideRepeatEntrypoints();
            repeatResizeObserver?.disconnect();
            return;
        }
        for (const slot of Array.from(document.querySelectorAll('.qqnt-toolbox-repeat-slot'))) {
            const messageElement = getMessageElementFromElement(slot);
            const record = messageElement ? findMessageRecordFromElement(messageElement) || repeatButtonRecords.get(slot) : null;
            if (!messageElement || !isRepeatableRecord(record)) {
                removeRepeatSlot(slot);
                continue;
            }
            ensureSideRepeatEntrypoint(messageElement, record);
        }
        const hoveredMessages = new Set();
        document.querySelectorAll('.message:hover, .ml-item:hover').forEach(element => {
            const messageElement = getMessageElementFromElement(element);
            if (messageElement) {
                hoveredMessages.add(messageElement);
            }
        });
        for (const messageElement of hoveredMessages) {
            const record = findMessageRecordFromElement(messageElement);
            ensureSideRepeatEntrypoint(messageElement, record);
        }
    }

    function scheduleRepeatEntrypointRefresh() {
        if (repeatRefreshTimer) {
            return;
        }
        repeatRefreshTimer = window.setTimeout(() => {
            repeatRefreshTimer = 0;
            refreshRepeatEntrypoints();
        }, 80);
    }

    function installRepeatEntrypoints() {
        injectStyle();
        if (!repeatResizeObserver && typeof ResizeObserver === 'function') {
            repeatResizeObserver = new ResizeObserver(entries => {
                if (!shouldUseSideRepeat()) {
                    return;
                }
                for (const entry of entries) {
                    const messageElement = entry.target;
                    if (!messageElement.isConnected) {
                        repeatResizeObserver.unobserve(messageElement);
                        continue;
                    }
                    const button = messageElement.querySelector?.('.qqnt-toolbox-repeat-slot');
                    const record = button && (
                        findMessageRecordFromElement(messageElement) || repeatButtonRecords.get(button)
                    );
                    if (button && isRepeatableRecord(record)) {
                        positionSideRepeatButton(button, messageElement, record);
                    }
                }
            });
        }
        scheduleRepeatEntrypointRefresh();
    }

    function handleRepeatPeerInteraction(event) {
        const target = event.target instanceof Element ? event.target : null;
        if (target && getMessageElementFromElement(target)) {
            rememberActiveRepeatPeer();
        }
    }

    function compactText(value) {
        const content = typeof value === 'string' || typeof value === 'number'
            ? value
            : value?.textContent;
        return String(content || '')
            .replace(/\s+/g, '')
            .trim();
    }

    function isVisible(element) {
        const rect = element?.getBoundingClientRect?.();
        const style = element ? getComputedStyle(element) : null;
        return Boolean(rect && rect.width > 0 && rect.height > 0 && style?.display !== 'none' && style?.visibility !== 'hidden');
    }

    function distanceToRect(point, rect) {
        const dx = point.x < rect.left ? rect.left - point.x : point.x > rect.right ? point.x - rect.right : 0;
        const dy = point.y < rect.top ? rect.top - point.y : point.y > rect.bottom ? point.y - rect.bottom : 0;
        return Math.hypot(dx, dy);
    }

    function getNativeMenuItemElements(menu) {
        return getContextMenuItemElements(menu, false);
    }

    function getVisibleNativeContextMenus() {
        return Array.from(document.querySelectorAll('.q-context-menu, [class*="context-menu"], [role="menu"]'))
            .filter(menu => {
                if (menu.classList.contains('qqnt-toolbox-fallback-context-menu')) {
                    return false;
                }
                if (menu.matches('.q-context-menu-item, [class*="context-menu-item"], [role="menuitem"]')) {
                    return false;
                }
                if (!isVisible(menu)) {
                    return false;
                }
                const rect = menu.getBoundingClientRect();
                return rect.width >= 40 && rect.height >= 24 && getNativeMenuItemElements(menu).length > 0;
            });
    }

    function closePokeContextMenu(menu) {
        const closed = closeNativeContextMenu(menu);
        if (closed) {
            queueMicrotask(() => restorePokeRecallMenu(menu));
        }
        return closed;
    }

    function findNativeContextMenuNear(point) {
        const menus = getVisibleNativeContextMenus();
        return menus
            .map(menu => {
                const rect = menu.getBoundingClientRect();
                return { menu, rect, distance: distanceToRect(point, rect) };
            })
            .filter(item => item.distance <= 360 || (
                point.x >= item.rect.left - 48 &&
                point.x <= item.rect.right + 48 &&
                point.y >= item.rect.top - 48 &&
                point.y <= item.rect.bottom + 48
            ))
            .sort((a, b) => a.distance - b.distance || (a.rect.width * a.rect.height) - (b.rect.width * b.rect.height))[0]?.menu || null;
    }

    function setNativeMenuItemLabel(item, label) {
        const textNode = item.querySelector?.('.q-context-menu-item__text,[class*="context-menu-item__text"]');
        if (textNode) {
            textNode.textContent = label;
            return;
        }
        const directText = Array.from(item.childNodes || [])
            .find(node => node.nodeType === Node.TEXT_NODE && node.nodeValue.trim());
        if (directText) {
            directText.nodeValue = label;
            return;
        }
        item.append(document.createTextNode(label));
    }

    function setNativeMenuItemRepeatIcon(item) {
        const icon = item.querySelector?.('.q-context-menu-item__icon,[class*="context-menu-item__icon"]');
        if (!icon || icon.querySelector('.qqnt-toolbox-repeat-menu-plus-one')) {
            return;
        }
        const plusOne = createQqPlusOneIcon();
        plusOne.classList.add('qqnt-toolbox-repeat-menu-plus-one');
        plusOne.setAttribute('aria-hidden', 'true');
        plusOne.querySelectorAll('[stroke]').forEach(element => {
            if (element.getAttribute('stroke') !== 'none') {
                element.setAttribute('stroke', 'currentColor');
            }
        });
        plusOne.querySelectorAll('[fill]').forEach(element => {
            if (element.getAttribute('fill') !== 'none') {
                element.setAttribute('fill', 'currentColor');
            }
        });
        icon.replaceChildren(plusOne);
        icon.style.display = icon.style.display || 'flex';
        icon.style.alignItems = 'center';
        icon.style.justifyContent = 'center';
        icon.style.background = 'transparent';
        icon.style.backgroundImage = 'none';
        icon.style.maskImage = 'none';
        icon.style.webkitMaskImage = 'none';
    }

    function setNativeMenuItemQrIcon(item) {
        const icon = item.querySelector?.('.q-context-menu-item__icon,[class*="context-menu-item__icon"]');
        if (!icon) {
            return;
        }
        const svg = createQrCodeIcon();
        svg.style.width = '16px';
        svg.style.height = '16px';
        icon.replaceChildren(svg);
        icon.style.display = icon.style.display || 'flex';
        icon.style.alignItems = 'center';
        icon.style.justifyContent = 'center';
        icon.style.background = 'transparent';
        icon.style.backgroundImage = 'none';
        icon.style.maskImage = 'none';
        icon.style.webkitMaskImage = 'none';
    }

    function setNativeMenuItemMessageImageIcon(item) {
        const icon = item.querySelector?.('.q-context-menu-item__icon,[class*="context-menu-item__icon"]');
        if (!icon) {
            return;
        }
        const svg = createMessageImageIcon();
        svg.style.width = '16px';
        svg.style.height = '16px';
        icon.replaceChildren(svg);
        icon.style.display = icon.style.display || 'flex';
        icon.style.alignItems = 'center';
        icon.style.justifyContent = 'center';
        icon.style.background = 'transparent';
        icon.style.backgroundImage = 'none';
        icon.style.maskImage = 'none';
        icon.style.webkitMaskImage = 'none';
    }

    function setNativeMenuItemPullIcon(item) {
        const icon = item.querySelector?.('.q-context-menu-item__icon,[class*="context-menu-item__icon"]');
        if (!icon) {
            return;
        }
        const namespace = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(namespace, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.style.width = '16px';
        svg.style.height = '16px';
        for (const data of ['M12 3v12', 'm7 10 5 5 5-5', 'M5 21h14']) {
            const path = document.createElementNS(namespace, 'path');
            path.setAttribute('d', data);
            path.setAttribute('stroke', 'currentColor');
            path.setAttribute('stroke-width', '1.8');
            path.setAttribute('stroke-linecap', 'round');
            path.setAttribute('stroke-linejoin', 'round');
            svg.append(path);
        }
        icon.replaceChildren(svg);
        icon.style.display = icon.style.display || 'flex';
        icon.style.alignItems = 'center';
        icon.style.justifyContent = 'center';
        icon.style.background = 'transparent';
        icon.style.backgroundImage = 'none';
        icon.style.maskImage = 'none';
        icon.style.webkitMaskImage = 'none';
    }

    function setNativeMenuItemPokeIcon(item) {
        const icon = item.querySelector?.('.q-context-menu-item__icon,[class*="context-menu-item__icon"]');
        if (!icon) {
            return;
        }
        const svgNamespace = 'http://www.w3.org/2000/svg';
        const iconElement = document.createElement('i');
        iconElement.className = 'q-svg-icon q-icon vue-component';
        iconElement.style.width = '16px';
        iconElement.style.height = '16px';
        iconElement.style.color = 'inherit';
        const svg = document.createElementNS(svgNamespace, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        const path = document.createElementNS(svgNamespace, 'path');
        path.setAttribute('d', 'M15.1326 5.12573C15.6495 3.98089 17.1938 3.79238 17.9597 4.7644L20.7273 8.27612L20.7205 8.28003L21.2917 9.00366C21.2967 9.00998 21.2991 9.0141 21.2996 9.01538V19.0935C21.2992 19.5667 20.9152 19.9509 20.4412 19.9509H11.9167C11.3487 19.9507 10.8224 19.6605 10.5183 19.1863L10.4607 19.0886L9.03394 16.4919C8.86227 16.1793 8.77226 15.8276 8.77222 15.4705V12.7166H4.56226C3.53378 12.7164 2.70009 11.8825 2.69995 10.8542L2.70972 10.6638C2.80515 9.72475 3.59815 8.99206 4.56226 8.99194H15.614L15.4246 8.08765L15.0193 6.15308C14.9565 5.85276 14.9787 5.53756 15.0828 5.2478L15.1326 5.12573Z');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '1.5');
        svg.appendChild(path);
        iconElement.appendChild(svg);
        icon.replaceChildren(iconElement);
        icon.style.display = icon.style.display || 'flex';
        icon.style.alignItems = 'center';
        icon.style.justifyContent = 'center';
        icon.style.background = 'transparent';
        icon.style.backgroundImage = 'none';
        icon.style.maskImage = 'none';
        icon.style.webkitMaskImage = 'none';
        icon.style.visibility = 'visible';
    }

    function setNativeMenuItemRecallIcon(item) {
        const icon = item.querySelector?.('.q-context-menu-item__icon,[class*="context-menu-item__icon"]');
        if (!icon) {
            return;
        }
        const namespace = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(namespace, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('width', '16');
        svg.setAttribute('height', '16');
        const path = document.createElementNS(namespace, 'path');
        path.setAttribute('d', 'M9 7 4 12l5 5M5 12h8a6 6 0 0 1 6 6');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '1.7');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svg.append(path);
        icon.replaceChildren(svg);
        icon.style.display = icon.style.display || 'flex';
        icon.style.alignItems = 'center';
        icon.style.justifyContent = 'center';
        icon.style.background = 'transparent';
        icon.style.backgroundImage = 'none';
        icon.style.maskImage = 'none';
        icon.style.webkitMaskImage = 'none';
        icon.style.visibility = 'visible';
    }

    function createPokeMenuItem(menu, payload, avatar) {
        const template = getNativeMenuItemElements(menu)[0];
        const item = template?.cloneNode(true) || document.createElement('div');
        item.classList?.add('qqnt-toolbox-poke-menu-item');
        if (!template) {
            item.classList.add('q-context-menu-item');
            const icon = document.createElement('span');
            icon.className = 'q-context-menu-item__icon';
            const label = document.createElement('span');
            label.className = 'q-context-menu-item__text';
            item.append(icon, label);
        }
        item.removeAttribute('id');
        item.setAttribute('role', item.getAttribute('role') || 'menuitem');
        item.setAttribute('tabindex', '-1');
        setNativeMenuItemLabel(item, text('\u6233\u4e00\u6233'));
        setNativeMenuItemPokeIcon(item);
        const stop = event => {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation?.();
        };
        item.addEventListener('pointerdown', stop, true);
        item.addEventListener('mousedown', stop, true);
        item.addEventListener('click', event => {
            stop(event);
            closePokeContextMenu(menu);
            sendAvatarPoke(payload, avatar, 'context-menu');
            if (menu.id === POKE_FALLBACK_MENU_ID) {
                removeFallbackPokeMenu();
            }
        }, true);
        return item;
    }

    function removeFallbackRepeatMenu() {
        document.getElementById(REPEAT_FALLBACK_MENU_ID)?.remove();
    }

    function createRepeatFallbackMenuItem(record) {
        const config = createRepeatContextMenuConfig(record);
        const item = document.createElement('div');
        item.className = 'q-context-menu-item qqnt-toolbox-repeat-menu-item';
        item.setAttribute('role', 'menuitem');
        item.setAttribute('tabindex', '-1');
        const icon = document.createElement('span');
        icon.className = 'q-context-menu-item__icon';
        const label = document.createElement('span');
        label.className = 'q-context-menu-item__text';
        label.textContent = config.text;
        item.append(icon, label);
        setNativeMenuItemRepeatIcon(item);
        const stop = event => {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation?.();
        };
        item.addEventListener('pointerdown', stop, true);
        item.addEventListener('mousedown', stop, true);
        item.addEventListener('click', event => {
            stop(event);
            removeFallbackRepeatMenu();
            config.handler();
        }, true);
        return item;
    }

    function showFallbackRepeatMenu(event, record) {
        removeFallbackRepeatMenu();
        injectStyle();
        const menu = document.createElement('div');
        menu.id = REPEAT_FALLBACK_MENU_ID;
        menu.className = 'q-context-menu qqnt-toolbox-fallback-context-menu';
        menu.setAttribute('role', 'menu');
        menu.append(createRepeatFallbackMenuItem(record));
        document.body?.append(menu);
        const rect = menu.getBoundingClientRect();
        menu.style.left = `${Math.max(8, Math.min(event.clientX, window.innerWidth - rect.width - 8))}px`;
        menu.style.top = `${Math.max(8, Math.min(event.clientY, window.innerHeight - rect.height - 8))}px`;
    }

    function removeFallbackPokeMenu() {
        nativeMenuSuppressionObserver?.disconnect();
        nativeMenuSuppressionObserver = null;
        window.clearTimeout(nativeMenuSuppressionTimer);
        nativeMenuSuppressionTimer = 0;
        document.getElementById(POKE_FALLBACK_MENU_ID)?.remove();
    }

    function suppressNativeContextMenus() {
        nativeMenuSuppressionObserver?.disconnect();
        window.clearTimeout(nativeMenuSuppressionTimer);
        const removeCompetingMenus = () => {
            getVisibleNativeContextMenus().forEach(menu => menu.remove());
        };
        removeCompetingMenus();
        nativeMenuSuppressionObserver = new MutationObserver(removeCompetingMenus);
        nativeMenuSuppressionObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
        nativeMenuSuppressionTimer = window.setTimeout(() => {
            nativeMenuSuppressionObserver?.disconnect();
            nativeMenuSuppressionObserver = null;
            nativeMenuSuppressionTimer = 0;
        }, 900);
    }

    function showFallbackPokeMenu(point, payload, avatar, requestId) {
        if (requestId !== pokeMenuRequestId || supportsNativeNudge() || Number(payload?.chatType) !== 1 ||
            !isFeatureEnabled('entertainment.rightClickAvatarPoke')) {
            return false;
        }
        removeFallbackPokeMenu();
        injectStyle();
        const menu = document.createElement('div');
        menu.id = POKE_FALLBACK_MENU_ID;
        menu.className = 'q-context-menu qqnt-toolbox-fallback-context-menu';
        menu.setAttribute('role', 'menu');
        menu.append(createPokeMenuItem(menu, payload, avatar));
        document.body?.append(menu);
        const rect = menu.getBoundingClientRect();
        menu.style.left = `${Math.max(8, Math.min(point.x, window.innerWidth - rect.width - 8))}px`;
        menu.style.top = `${Math.max(8, Math.min(point.y, window.innerHeight - rect.height - 8))}px`;
        suppressNativeContextMenus();
        return true;
    }

    function syncPokeMenuItem(point, payload, avatar, menu = null) {
        menu = menu || findNativeContextMenuNear(point);
        if (!menu) {
            return false;
        }
        const enabled = isFeatureEnabled('entertainment.rightClickAvatarPoke');
        const nativeItems = getNativeMenuItemElements(menu)
            .filter(item => ['\u6233\u6233', '\u6233\u4e00\u6233'].includes(compactText(item)));
        if (nativeItems.length) {
            nativeItems.forEach(item => {
                setNativeMenuItemLabel(item, text('\u6233\u4e00\u6233'));
                setToolboxHidden(item, !enabled);
            });
            return true;
        }
        if (!enabled || supportsNativeNudge()) {
            return false;
        }
        if (menu.querySelector('.qqnt-toolbox-poke-menu-item')) {
            return true;
        }
        const items = getNativeMenuItemElements(menu);
        const pokeItem = createPokeMenuItem(menu, payload, avatar);
        if (items[0]?.parentElement) {
            items[0].parentElement.insertBefore(pokeItem, items[0]);
        } else {
            menu.insertBefore(pokeItem, menu.firstChild);
        }
        return true;
    }

    function schedulePokeContextMenu(event, payload, avatar, requestId) {
        const point = { x: event.clientX, y: event.clientY };
        const run = () => requestId === pokeMenuRequestId && syncPokeMenuItem(point, payload, avatar);
        [24, 72, 160, 300, 480].forEach(delay => setTimeout(run, delay));
        setTimeout(() => {
            if (requestId === pokeMenuRequestId && !findNativeContextMenuNear(point)) {
                showFallbackPokeMenu(point, payload, avatar, requestId);
            }
        }, 540);
        const observer = new MutationObserver(() => {
            if (requestId !== pokeMenuRequestId) {
                observer.disconnect();
                return;
            }
            if (run()) {
                observer.disconnect();
            }
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        setTimeout(() => observer.disconnect(), 900);
    }

    function createRepeatContextMenuConfig(record) {
        return {
            type: TOOLBOX_MENU_TYPE_REPEAT,
            text: text('\u590d\u8bfb'),
            icon: 'copy',
            when: () => true,
            handler: () => repeatRecord(record),
            __qqntToolboxDescriptor: {
                id: 'toolbox:repeat',
                label: text('\u590d\u8bfb'),
                toolbox: true
            },
            __qqntToolboxInsertAfter: ['qq:\u8f6c\u53d1']
        };
    }

    function createQrScanContextMenuConfig(payload) {
        return {
            type: TOOLBOX_MENU_TYPE_QR_SCAN,
            text: text('识别二维码'),
            icon: 'scan',
            when: () => true,
            handler: () => requestQrScan(payload),
            __qqntToolboxDescriptor: {
                id: 'toolbox:qr-scan',
                label: text('识别二维码'),
                toolbox: true
            },
            __qqntToolboxInsertAfter: ['qq:识别图中文字', 'qq:提取文字']
        };
    }

    function createMessageImageContextMenuConfig(messageElement) {
        return {
            type: TOOLBOX_MENU_TYPE_MESSAGE_TO_IMAGE,
            text: text('转图'),
            icon: 'image',
            when: () => true,
            handler: () => window.setTimeout(() => renderSingleMessageImage(messageElement), 0),
            __qqntToolboxDescriptor: {
                id: 'toolbox:message-to-image',
                label: text('转图'),
                toolbox: true
            },
            __qqntToolboxInsertAfter: ['qq:复制']
        };
    }

    function createMessagePullContextMenuConfig(record) {
        return {
            type: TOOLBOX_MENU_TYPE_MESSAGE_PULL,
            text: text('拉取'),
            icon: 'download',
            when: () => true,
            handler: () => window.setTimeout(() => messagePacketEditor?.pull(record), 0),
            __qqntToolboxDescriptor: {
                id: 'toolbox:message-pull',
                label: text('拉取'),
                toolbox: true
            },
            __qqntToolboxInsertAfter: ['qq:复制']
        };
    }

    function createPokeRecallMenuItem(menu, record, messageElement) {
        const template = getNativeMenuItemElements(menu)[0];
        const item = template?.cloneNode(true) || document.createElement('div');
        item.classList?.add('qqnt-toolbox-poke-recall-menu-item');
        item.removeAttribute('id');
        item.setAttribute('role', item.getAttribute('role') || 'menuitem');
        item.setAttribute('tabindex', '-1');
        setNativeMenuItemLabel(item, text('\u64a4\u56de'));
        setNativeMenuItemRecallIcon(item);
        const stop = event => {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation?.();
        };
        item.addEventListener('pointerdown', stop, true);
        item.addEventListener('mousedown', stop, true);
        item.addEventListener('click', event => {
            stop(event);
            const payload = createPokeRecallPayload(record);
            const recallPoke = getBridge()?.recallPoke;
            closePokeContextMenu(menu);
            if (!payload || typeof recallPoke !== 'function') {
                return;
            }
            Promise.resolve(recallPoke(payload))
                .then(result => {
                    if (result?.ok) {
                        markPokeRecalled(messageElement, record);
                    }
                })
                .catch(() => {});
        }, true);
        return item;
    }

    function restorePokeRecallMenu(root = document) {
        root.querySelectorAll?.('[data-qqnt-toolbox-poke-recall-hidden="true"]').forEach(item => {
            delete item.dataset.qqntToolboxPokeRecallHidden;
            item.hidden = false;
            item.classList.remove('qqnt-toolbox-poke-recall-native-hidden');
        });
        root.querySelectorAll?.('.qqnt-toolbox-poke-recall-menu-item').forEach(item => item.remove());
    }

    function insertPokeRecallMenuItem(point, record, messageElement, menu = null) {
        menu = menu || findNativeContextMenuNear(point);
        if (!menu || menu.querySelector('.qqnt-toolbox-poke-recall-menu-item')) {
            return Boolean(menu);
        }
        const items = getNativeMenuItemElements(menu);
        const recallItem = createPokeRecallMenuItem(menu, record, messageElement);
        const clearItem = items.find(item => compactText(item) === text('\u6e05\u5c4f'));
        if (clearItem?.parentElement) {
            clearItem.parentElement.insertBefore(recallItem, clearItem);
            clearItem.dataset.qqntToolboxPokeRecallHidden = 'true';
            clearItem.hidden = true;
            clearItem.classList.add('qqnt-toolbox-poke-recall-native-hidden');
        } else if (items[0]?.parentElement) {
            items[0].parentElement.insertBefore(recallItem, items[0]);
        } else {
            menu.insertBefore(recallItem, menu.firstChild);
        }
        return true;
    }

    function schedulePokeRecallContextMenu(event, record) {
        if (supportsNativeNudge() || getPokeRecordOwnership(record) !== 'own') {
            return;
        }
        const point = { x: event.clientX, y: event.clientY };
        const messageElement = event.target instanceof Element
            ? getMessageElementFromElement(event.target)
            : null;
        const run = () => insertPokeRecallMenuItem(point, record, messageElement);
        setTimeout(run, 0);
        setTimeout(run, 48);
        setTimeout(run, 140);
    }

    function getToolboxMessageContextMenuItems({
        originalContext,
        sourceEvent,
        sourceEventPath,
        messageElement: capturedMessage
    }) {
        const messageElement = capturedMessage || getMessageContextTargetFromEvent(sourceEvent);
        const record = isMsgRecord(originalContext?.msgRecord)
            ? originalContext.msgRecord
            : messageElement && findMessageRecordFromElement(messageElement);
        if (!isMsgRecord(record)) {
            return [];
        }
        const items = [];
        if (shouldUseContextRepeat() && isRepeatableRecord(record)) {
            items.push(createRepeatContextMenuConfig(record));
        }
        if (isConfigEnabled('interfaceTweaks.activeQrScan')) {
            const payload = createQrScanPayload(sourceEvent, null, sourceEventPath);
            if (payload) {
                items.push(createQrScanContextMenuConfig(payload));
            }
        }
        if (isConfigEnabled('messageTweaks.messageToImage') && messageElement) {
            items.push(createMessageImageContextMenuConfig(messageElement));
        }
        if (isConfigEnabled('messageTweaks.sendArkMessage') && [1, 2].includes(Number(record.chatType))) {
            items.push(createMessagePullContextMenuConfig(record));
        }
        return items;
    }

    function decorateToolboxMessageContextMenuItem({ item }) {
        const label = compactText(item);
        if (shouldUseContextRepeat() && label === text('\u590d\u8bfb')) {
            item.classList.add('qqnt-toolbox-repeat-menu-item');
            setNativeMenuItemRepeatIcon(item);
        } else if (isConfigEnabled('interfaceTweaks.activeQrScan') && label === text('识别二维码')) {
            item.classList.add('qqnt-toolbox-qr-scan-menu-item');
            setNativeMenuItemQrIcon(item);
        } else if (isConfigEnabled('messageTweaks.messageToImage') && label === text('转图')) {
            item.classList.add('qqnt-toolbox-message-to-image-menu-item');
            setNativeMenuItemMessageImageIcon(item);
        } else if (isConfigEnabled('messageTweaks.sendArkMessage') && label === text('拉取')) {
            item.classList.add('qqnt-toolbox-message-pull-menu-item');
            setNativeMenuItemPullIcon(item);
        }
    }

    function installMessageContextMenuActions() {
        if (messageContextMenuActionsInstalled) {
            return;
        }
        const controller = getContextMenuOrderController();
        controller.registerExtension({
            id: 'toolbox-message-actions',
            getItems: getToolboxMessageContextMenuItems,
            onItemMounted: decorateToolboxMessageContextMenuItem
        });
        handleToolboxVueComponentMount = component => controller.handleVueComponentMount(component);
        messageContextMenuActionsInstalled = true;
    }

    function isPanelShortcut(event) {
        return isConfigEnabled('floatingPanel.enabled') &&
            matchesShortcut(event, getByPath(currentConfig, 'floatingPanel.shortcut'));
    }

    async function loadConfig() {
        const bridge = await waitForBridge();
        if (!bridge?.getConfig) {
            configReady = true;
            syncMessageBadgeObserver(true);
            syncRendererReadyDiagnostic();
            return;
        }
        try {
            currentConfig = normalizeRendererConfig(await bridge.getConfig());
        } catch {
        } finally {
            configReady = true;
            messageImageController?.sync();
            getContextMenuOrderController().syncConfig();
            syncReactionLimitFeature();
            syncMessageBadgeObserver(true);
            refreshConfigViews();
            refreshRepeatEntrypoints();
            scheduleRepeatEntrypointRefresh();
            scheduleInterfaceTweaksRefresh();
            syncRendererReadyDiagnostic();
        }
    }

    function subscribeConfig() {
        const bridge = getBridge();
        if (!bridge?.onConfigChanged) {
            return;
        }
        bridge.onConfigChanged(config => {
            currentConfig = normalizeRendererConfig(config);
            configReady = true;
            messageImageController?.sync();
            getContextMenuOrderController().syncConfig();
            syncReactionLimitFeature();
            syncMessageBadgeObserver(true);
            refreshConfigViews();
            scheduleRepeatEntrypointRefresh();
            scheduleInterfaceTweaksRefresh();
            syncRendererReadyDiagnostic();
        });
    }

    async function loadAntiRecallStatus() {
        const bridge = await waitForBridge();
        if (typeof bridge?.getAntiRecallStatus !== 'function') {
            return;
        }
        try {
            currentAntiRecallStatus = await bridge.getAntiRecallStatus();
            refreshConfigViews();
        } catch {
        }
    }

    function subscribeAntiRecallStatus() {
        const bridge = getBridge();
        if (typeof bridge?.onAntiRecallStatusChanged !== 'function') {
            return;
        }
        bridge.onAntiRecallStatusChanged(status => {
            currentAntiRecallStatus = status;
            refreshConfigViews();
        });
    }

    async function loadUpdateState() {
        const bridge = await waitForBridge();
        if (typeof bridge?.getUpdateState !== 'function') {
            return;
        }
        try {
            currentUpdateState = normalizeUpdateState(await bridge.getUpdateState());
            refreshConfigViews();
        } catch {
        }
    }

    function subscribeUpdateState() {
        const bridge = getBridge();
        if (typeof bridge?.onUpdateStateChanged !== 'function') {
            return;
        }
        bridge.onUpdateStateChanged(state => {
            currentUpdateState = normalizeUpdateState(state);
            refreshConfigViews();
        });
    }

    async function initSettingWindow(view) {
        if (!(view instanceof HTMLElement)) {
            return;
        }
        await Promise.all([loadConfig(), loadAntiRecallStatus(), injectSettingsStyle()]);
        stopShortcutCapture();
        document.getElementById(SETTINGS_ID)?.remove();
        createPanel({ settings: true, mount: view });
        refreshConfigViews();
    }

    initializeToolboxSettings = initSettingWindow;

    document.addEventListener('click', handleEmojiImageClick, true);
    document.addEventListener('click', handleSingleClickMedia, true);
    document.addEventListener('pointerdown', handleForwardOpenIntent, true);
    document.addEventListener('pointerdown', noteChatPointerInput, true);
    document.addEventListener('wheel', noteChatScrollInput, { capture: true, passive: true });
    document.addEventListener('keydown', noteChatScrollKeyInput, true);
    document.addEventListener('scroll', handleChatScroll, true);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' || activeShortcutCapture || !configReady ||
            !isPanelShortcut(event) || event.repeat) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        togglePanel();
    }, true);
    window.addEventListener('keydown', handleFloatingPanelEscape, true);

    document.addEventListener('keyup', event => {
        if (event.key === 'Escape' || !configReady || !isPanelShortcut(event)) {
            return;
        }
        event.stopPropagation();
    }, true);

    installMessageContextMenuActions();

    document.addEventListener('pointerdown', handleRepeatPeerInteraction, true);
    document.addEventListener('pointerdown', handleRepeatPlusOneEvent, true);
    document.addEventListener('mousedown', handleRepeatPlusOneEvent, true);
    document.addEventListener('click', handleRepeatPlusOneEvent, true);
    document.addEventListener('pointerover', handleRepeatMessagePointerOver, true);
    document.addEventListener('mouseup', handleSideBackMouseUp, true);
    document.addEventListener('dragstart', handleRecentContactDragStart, true);
    document.addEventListener('pointerdown', handlePreventMessageDragPointerDown, true);
    document.addEventListener('pointerup', handlePreventMessageDragPointerUp, true);
    document.addEventListener('mousemove', handlePreventMessageDragMove, true);
    document.addEventListener('pointerdown', handleImageViewerPointerDown, true);
    document.addEventListener('pointermove', handleImageViewerPointerMove, true);
    document.addEventListener('pointerup', handleImageViewerPointerUp, true);

    document.addEventListener('contextmenu', event => {
        if (supportsNativeNudge()) {
            return;
        }
        const messageTarget = getMessageContextTargetFromEvent(event);
        const record = messageTarget ? findMessageRecordFromElement(messageTarget) : null;
        if (getPokeRecordOwnership(record) !== 'own') {
            return;
        }
        restorePokeRecallMenu();
        schedulePokeRecallContextMenu(event, record);
    }, true);

    document.addEventListener('contextmenu', event => {
        const pokeRequestId = ++pokeMenuRequestId;
        removeFallbackPokeMenu();
        removeFallbackRepeatMenu();
        document.querySelectorAll('.qqnt-toolbox-poke-menu-item').forEach(item => item.remove());
        const avatar = getPokeAvatarFromEvent(event);
        const messageTarget = avatar ? null : getMessageContextTargetFromEvent(event);
        if (messageTarget) {
            captureChatScrollGuard('context-menu', messageTarget);
        }
        const directRecord = messageTarget ? findMessageRecordFromElement(messageTarget) : null;
        const pokeRecord = !avatar && getPokeRecordEvent(directRecord) ? directRecord : null;
        const contextRecord = pokeRecord || directRecord;
        const pokeOwnership = pokeRecord
            ? getPokeRecordOwnership(pokeRecord)
            : 'not-poke';
        const menuController = getContextMenuOrderController();
        const messageMenuPrepared = messageTarget
            ? menuController.handleContextMenu(event, messageTarget)
            : false;
        const nativeMenuPrepared = menuController.handleNativeContextMenu(
            event,
            event.target,
            avatar ? 'avatar' : messageTarget ? 'message' : ''
        );
        const menuPrepared = messageMenuPrepared || nativeMenuPrepared;
        if (messageTarget && shouldUseContextRepeat() && isForwardRecordWindow() &&
            Array.isArray(directRecord?.elements) &&
            directRecord.elements.some(element => Number(element?.elementType) === 16)) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation?.();
            showFallbackRepeatMenu(event, directRecord);
        }
        recordRendererDiagnostic('context-menu.opened', {
            contextKind: avatar ? 'avatar' : messageTarget ? 'message' : 'other',
            elementTypes: Array.isArray(contextRecord?.elements)
                ? Array.from(new Set(contextRecord.elements.map(element => Number(element?.elementType) || 0)))
                : [],
            forwardDetail: isForwardRecordWindow(),
            recordWindow: isSearchChatRecordWindow(),
            pokeOwnership,
            menuPrepared
        });
        getReactionLimitController().rememberContext(
            contextRecord
        );
        const pokeContext = avatar ? getPokeChatContext(avatar) : null;
        if (pokeContext?.isTemporary && isFeatureEnabled('entertainment.rightClickAvatarPoke')) {
            stopAvatarEvent(event);
            suppressNativeContextMenus();
            return;
        }
        const payload = avatar && getPokePayload(avatar, pokeContext);
        if (payload) {
            if (!supportsNativeNudge() && Number(payload.chatType) === 1) {
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation?.();
                showFallbackPokeMenu({ x: event.clientX, y: event.clientY }, payload, avatar, pokeRequestId);
            } else {
                schedulePokeContextMenu(event, payload, avatar, pokeRequestId);
            }
        }
    }, true);

    document.addEventListener('pointerdown', event => {
        const recallItem = document.querySelector('.qqnt-toolbox-poke-recall-menu-item');
        const recallMenu = recallItem?.closest?.('.q-context-menu, [class*="context-menu"], [role="menu"]');
        if (recallMenu && !recallMenu.contains(event.target)) {
            restorePokeRecallMenu(recallMenu);
        }
        const menu = document.getElementById(POKE_FALLBACK_MENU_ID);
        if (menu && !menu.contains(event.target)) {
            removeFallbackPokeMenu();
        }
        const repeatMenu = document.getElementById(REPEAT_FALLBACK_MENU_ID);
        if (repeatMenu && !repeatMenu.contains(event.target)) {
            removeFallbackRepeatMenu();
        }
    }, true);

    document.addEventListener('wheel', event => {
        if (!document.getElementById(POKE_FALLBACK_MENU_ID) &&
            !document.getElementById(REPEAT_FALLBACK_MENU_ID)) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
    }, { capture: true, passive: false });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            removeFallbackPokeMenu();
            removeFallbackRepeatMenu();
            restorePokeRecallMenu();
        }
    }, true);

    window.addEventListener('resize', () => {
        const panel = document.getElementById(PANEL_ID);
        if (!panel || panel.hidden) {
            scheduleRepeatEntrypointRefresh();
            return;
        }
        const rect = panel.getBoundingClientRect();
        const position = applyPosition(panel, rect.left, rect.top);
        setPanelState(position);
        scheduleRepeatEntrypointRefresh();
    });

    window.addEventListener('hashchange', scheduleRepeatEntrypointRefresh);
    window.addEventListener('blur', handleChatWindowBlur);
    window.addEventListener('focus', handleChatWindowFocus);

    fakeForwardEditor = createFakeForwardEditor({
        getEnabled: () => isConfigEnabled('fakeForward.enabled'),
        getPeer: () => getPeerFromRecord({}),
        getStorageScope: () => registeredPokeAccountUin || 'default',
        getFilePath: file => getBridge()?.getPathForFile?.(file) || file?.path || '',
        stageImage: payload => {
            const stageFakeForwardImage = getBridge()?.stageFakeForwardImage;
            if (typeof stageFakeForwardImage !== 'function') {
                throw new Error('图片暂存接口不可用');
            }
            return stageFakeForwardImage(payload);
        },
        resolveSenderName: senderUin => {
            const resolveSenderName = getBridge()?.resolveFakeForwardSenderName;
            if (typeof resolveSenderName !== 'function') {
                throw new Error('昵称查询接口不可用');
            }
            return resolveSenderName(senderUin);
        },
        send: payload => {
            const sendFakeForward = getBridge()?.sendFakeForward;
            if (typeof sendFakeForward !== 'function') {
                throw new Error('伪造合并转发接口不可用');
            }
            return sendFakeForward({
                ...payload,
                selfUin: registeredPokeAccountUin || registerPokeAccountFromPage(true)
            });
        },
        onError: error => recordRendererDiagnostic('fake-forward.failed', {
            reason: error?.message || String(error)
        }, 'error')
    });
    fakeForwardEditor.install();

    messagePacketEditor = createMessagePacketEditor({
        getEnabled: () => isConfigEnabled('messageTweaks.sendArkMessage'),
        getPeer: () => getPeerFromRecord({}),
        getSelfUin: () => registeredPokeAccountUin || registerPokeAccountFromPage(true),
        send: payload => {
            const sendMessagePacket = getBridge()?.sendMessagePacket;
            if (typeof sendMessagePacket !== 'function') {
                throw new Error('消息发送接口不可用');
            }
            return sendMessagePacket(payload);
        },
        pull: payload => {
            const pullMessagePacket = getBridge()?.pullMessagePacket;
            if (typeof pullMessagePacket !== 'function') {
                throw new Error('消息拉取接口不可用');
            }
            return pullMessagePacket(payload);
        },
        onError: error => recordRendererDiagnostic('message-packet.failed', {
            reason: error?.message || String(error)
        }, 'error')
    });
    messagePacketEditor.install();

    localStickerController = createLocalStickerController({
        getConfig: () => currentConfig,
        getBridge,
        getPeer: () => getPeerFromRecord({}),
        setConfigValue,
        onError: error => recordRendererDiagnostic('local-sticker.failed', {
            reason: error?.message || String(error)
        }, 'warn')
    });
    localStickerController.install();
    getMessageImageController().install();

    loadConfig().then(subscribeConfig).catch(() => {});
    loadAntiRecallStatus().then(subscribeAntiRecallStatus).catch(() => {});
    loadUpdateState().then(subscribeUpdateState).catch(() => {});
    installChatToolbarHoverBlocker();
    installProfileCardHoverBlocker();
    installPokeInteractions();
    installRepeatEntrypoints();
    installInterfaceTweaksObserver();
    installMessageBadgeObserver();
})().catch(error => {
    try {
        window.__qqntToolboxRendererInstalled = false;
        console.error('[QQNT Toolbox] renderer bootstrap failed:', error);
        Promise.resolve(window.qqnt_toolbox?.recordDiagnosticEvent?.({
            level: 'error',
            event: 'renderer.bootstrap-failed',
            details: { reason: error?.message || String(error) }
        })).catch(() => {});
    } catch {
    }
});

export function onVueComponentMount(component) {
    handleToolboxVueComponentMount(component);
}

export async function onSettingWindowCreated(view) {
    return initializeToolboxSettings(view);
}
