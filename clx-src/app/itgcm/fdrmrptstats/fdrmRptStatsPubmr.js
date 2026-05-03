/************************************************
 * @파일명 : fdrmRptStatsPubmt.js
 * @프로그램명 :
 * @작성자 : Lee.Hyesun
 * @작성일자: 2023. 7. 24. 오후 3:59:54
 * @수정로그 :
 * [일자, 수정자] 내용
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();

//=================================================================================
// [Function]
//=================================================================================

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

    util.Submit.send(app, "subList", function(pbSuccess){
        if (pbSuccess){
        	var embCaseMng = app.lookup("embapp_CASE_MNG");
            if (embCaseMng.hasAppMethod("doList")) {
                embCaseMng.callAppMethod("doList", app.lookup("dsCaseMngStats").getRowDataRanged());
            }

            var embSprtSrvc1 = app.lookup("embapp_SPRT_SRVC_01");
            if (embSprtSrvc1.hasAppMethod("doList")) {
                embSprtSrvc1.callAppMethod("doList", app.lookup("dsSrvcStats").getRowDataRanged());
            }

            var embLvngSlfrl = app.lookup("embapp_LVNG_SLFRL");
            if (embLvngSlfrl.hasAppMethod("doList")) {
                embLvngSlfrl.callAppMethod("doList", app.lookup("dsLvngSlfrl").getRowDataRanged());
            }

            var embAftfct  = app.lookup("embapp_AFTFCT");
            if (embAftfct.hasAppMethod("doList")) {
                embAftfct.callAppMethod("doList", app.lookup("dsAftfct").getRowDataRanged());
            }

            var embSrvcDgstfn = app.lookup("embapp_SRVC_DGSTFN");
            if (embSrvcDgstfn.hasAppMethod("doList")) {
                embSrvcDgstfn.callAppMethod("doList", app.lookup("dsSrvcDgstfn").getRowDataRanged());
            }
        }
    })
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * 시도, 시군구 선택 값에 따라 기관 검색창 enable, value 설정
 */
function setInstNo() {
	var cmb1 = app.lookup("cmb1").value;
	var cmb2 = app.lookup("cmb2").value;
	var comSearchInput = app.lookup("comSearchInput");
	if (!ValueUtil.isNull(cmb1) || !ValueUtil.isNull(cmb2)) {
		comSearchInput.enabled = false;
		comSearchInput.value = "";
	} else {
		comSearchInput.enabled = true;
	}
	util.Control.redraw(app, "grp38");

}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {}
	});
	util.Submit.send(app, "subOnload2", function(pbSuccess) {
		if (pbSuccess) {}
	});

	var embCaseMng = app.lookup("embapp_CASE_MNG");
    embCaseMng.ready(function(app) {
        if (embCaseMng.hasAppMethod("setFieldLabel")) {
            embCaseMng.callAppMethod("setFieldLabel", "1. 입소․퇴소 사례관리", false, "*이용자 포함")
        }
    })

    var embSprtSrvc1 = app.lookup("embapp_SPRT_SRVC_01");
    embSprtSrvc1.ready(function(app) {
        if (embSprtSrvc1.hasAppMethod("setFieldLabel")) {
            embSprtSrvc1.callAppMethod("setFieldLabel", "2. 지원서비스", "(단위 : 건)", "*이용자 포함")
        }
    })

    var embLvngSlfrl = app.lookup("embapp_LVNG_SLFRL");
    embLvngSlfrl.ready(function(app) {
        if (embLvngSlfrl.hasAppMethod("setFieldLabel")) {
            embLvngSlfrl.callAppMethod("setFieldLabel", "3. 퇴소 후 자립현황", "(단위 : 명)","*이용자 포함")
        }
    })

    var embAftfct  = app.lookup("embapp_AFTFCT");
    embAftfct.ready(function(app) {
        if (embAftfct.hasAppMethod("setFieldLabel")) {
            embAftfct.callAppMethod("setFieldLabel", "4. 사후지원서비스", "(단위 : 건)", "*이용자 포함")
        }
    })

    var embSrvcDgstfn = app.lookup("embapp_SRVC_DGSTFN");
    embSrvcDgstfn.ready(function(app) {
        if (embSrvcDgstfn.hasAppMethod("setFieldLabel")) {
            embSrvcDgstfn.callAppMethod("setFieldLabel", "5. 서비스 만족도", false, "*이용자 포함")
        }
    })
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {

	// 조회조건 유효성 체크
	if (!util.validate(app, "grpSearch")) return false;

	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {

	util.DataMap.reset(app, "dmSearch");

    app.lookup("rdbInqSprtn").clearSelection();
    app.lookup("cmb1").value = "";
    app.lookup("cmb2").value = "";
    app.lookup("comSearchInput").value = "";

    app.lookup("cmndaterangecombo1").dateType = "DAY";
    app.lookup("cmndaterangecombo1").visible = false;
    util.Control.setEnable(app, true, ["cmb1", "cmb2", "comSearchInput"]);
    util.Control.setEnable(app, false, "cmb_RCPT_RQST_COURS_MLSFC_SE_CD");

    app.lookup("grpSearch").redraw();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbInqSprtnSelectionChange(e) {
	app.lookup("cmndaterangecombo1").visible = true;
	if (e.newSelection)
		app.lookup("cmndaterangecombo1").dateType = e.newSelection.value;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
	/**
	 * @type cpr.controls.ComboBox
	 */
	var cmb2 = app.lookup("cmb2");
	cmb2.selectItem(0);
	setInstNo();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputSearch(e) {
	var comSearchInput = e.control;
	var appid = "app/itgcms/syscmmn/popup/OrganizationView";
	var headerTitle = "의뢰 기관 조회";
	var width = 940;
	var height = 760;

	var dmSearch = app.lookup("dmSearch");
	util.Dialog.open(app, appid, headerTitle, width, height, function(e) {

		var dialog = e.control;
		var voReturnVal = dialog.returnValue;

		if (!ValueUtil.isNull(voReturnVal)) {
			dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO"));
			dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM"));
			app.lookup("cmb1").value = "";
			app.lookup("cmb1").enabled = false;
			app.lookup("cmb2").value = "";
			app.lookup("cmb2").enabled = false;
		}
		util.Control.redraw(app, "grp38");
	});

}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
	var cmb2 = e.control;
	setInstNo();
}