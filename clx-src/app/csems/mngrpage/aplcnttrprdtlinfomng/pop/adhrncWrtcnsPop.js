/************************************************
 * @파일명 : adhrncWrtcnsPop.js
 * @프로그램명 :
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 9. 14. 오전 11:23:29
 * @수정로그 :
 * [일자, 수정자] 내용
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();

var voInitValue;
var isSave = false;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();
//=================================================================================
// [Function]
//=================================================================================

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess) {

		if (app.lookup("dsWrtcns").getRowCount() == 0) {
			app.lookup("dmSearch").setValue("STS", "0");
			app.lookup("dsWrtcns").addRow();

		} else {
			app.lookup("dmSearch").setValue("STS", "1");
			app.lookup("dsWrtcns").setValue(0, "TRPR_INFO_NO", app.lookup("dmSearch").getValue("TRPR_INFO_NO"));
			app.lookup("dsWrtcns").setValue(0, "APLY_RCPT_SN", app.lookup("dmSearch").getValue("APLY_RCPT_SN"));
			setDtlCrud("READ");
		}

		app.lookup("grpData").redraw();
		if (pbSuccess) {
			if (psStatus == "save") {
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			} else {
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
	});
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {

	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess) {
		if (pbSuccess) {
			isSave = true;
			doList(isSave);
		}
	});
}

function setDtlCrud(psType) {
	var grpData = app.lookup("grpData");

	if (psType == "READ") {

		util.Control.setVisible(app, true, ["btnDtlRevise", "btnDtlClose"]);
		util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel"]);
		util.Control.setReadOnly(app, true, "grpData");
	}

	if (psType == "UPDATE") {
		util.Control.setVisible(app, true, ["btnDtlSave", "btnDtlCancel"]);
		util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlClose"]);
		util.Control.setReadOnly(app, false, "grpData");
	}

}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

	app.lookup("rdb1").focus();
	voInitValue = app.getHostProperty("initValue");
	app.lookup("dmSearch").build(voInitValue.initValue);
	doList();

	//    var voInitValue = app.getHostProperty("initValue");
	//
	//    if(voInitValue){
	//
	//        /*
	//         * TODO 전달받은 initValue를 처리합니다.
	//         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다.
	//         */
	//        util.Control.redraw(app, paCtlId);
	//    }
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e) {
	var btnDtlSave = e.control;

	if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
		util.Msg.alert(app, "등록 권한이 없습니다.");
		return;
	}

	// 필수 입력사항 체크
	for (var idx = 1; idx < 8; idx++) {
		if (ValueUtil.isNull(app.lookup("rdb" + idx).value)) {
			util.Msg.alert(app, "WRN-M001", "동의여부")
			return false;
		}
	}

	if (!util.validate(app, "ipb1")) return false;
	if (!util.validate(app, "ipb3")) return false;
	if (!util.validate(app, "ipb4")) return false;
	if (!util.validate(app, "ipb5")) return false;
	if (!util.validate(app, "ipb6")) return false;
	if (!util.validate(app, "ipb7")) return false;

	util.Msg.confirm(app, "CRM-M001", null, function() {
		doSave();
	}, null, "저장확인");

}

/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick(e) {
	var btnDtlCancel = e.control;
	setDtlCrud("READ");
	app.lookup("grpData").redraw();
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(e) {
	var btnDtlRevise = e.control;

	if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
		util.Msg.alert(app, "수정 권한이 없습니다.");
		return;
	}

	setDtlCrud("UPDATE");
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e) {
	var btnDtlClose = e.control;
	util.Msg.confirm(app, "닫으시겠습니까?", null, function() {
		app.close(isSave);
	}, null, "닫기 확인");

}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload(e) {
	app.close(isSave);
	e.preventDefault();
}