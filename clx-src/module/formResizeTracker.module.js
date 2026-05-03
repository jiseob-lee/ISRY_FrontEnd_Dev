/************************************************
 * FormLayoutResizeTracker.module.js
 * Created at 2020. 4. 24. 오후 12:32:55.
 *
 * @author jeeeyul
 ************************************************/

/**
 * 두 문자열 배열을 비교합니다.
 * @param {String[]} a
 * @param {String[]} b
 */
function equals(a, b) {
	if (a === null && b === null) {
		return true;
	}
	if (a === null || b === null) {
		return false;
	}

	if (a.length !== b.length) {
		return false;
	}

	return a.every(function(each, idx) {
		return each == b[idx];
	});
}

/**
 * @constructor
 * @param {cpr.controls.Container} container
 * @param {()=>void} resizeCallback
 */
function Tracker(container, resizeCallback) {
	this._container = container;
	this._resizeCallback = resizeCallback;

	/** @type cpr.controls.layouts.FormLayout */
	this._layout = container.getLayout();

	this._knownColumns = this._layout.getColumns().slice();
	this._knownRows = this._layout.getRows().slice();
}

Tracker.prototype.start = function() {
	this.onBeforeDraw = this.onBeforeDraw.bind(this);

	// 컨테이너가 새로 그려질 때 마다 체크.
	this._container.addEventListener("before-draw", this.onBeforeDraw);
};

/**
 * 마지막 확인 시점으로 부터 폼 레이아웃의 구획 크기가 변경되었는지 여부를 반환합니다.
 */
Tracker.prototype.isResized = function() {
	// 가로 영역이 변경 체크.
	if (!equals(this._knownColumns, this._layout.getColumns())) {
		return true;
	}

	// 세로 영역 변경 체크.
	if (!equals(this._knownRows, this._layout.getRows())) {
		return true;
	}

	return false;
}

/**
 * 컨테이너가 새로 그려질 때 마다 호출되는 핸들러.
 */
Tracker.prototype.onBeforeDraw = function() {
	if (this.isResized()) {
		// 현재 크기 기억.
		this._knownColumns = this._layout.getColumns().slice();
		this._knownRows = this._layout.getRows().slice();

		// 사용자 콜백 호출.
		this._resizeCallback();
	}
};

/**
 * 사용자가 폼 레이아웃 구분선을 드래그하여 리사이즈 한 경우의 콜백을 추가합니다.
 *  
 * @param {cpr.controls.Container} container 폼 레이아웃으로 구성된 그룹.
 * @param {()=>void)} callback 리사이즈 콜백.
 */
globals.hookFormResize = function(container, callback) {
	new Tracker(container, callback).start();
}