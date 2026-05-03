/************************************************
 * @파일명 : fdrmRptStatsCysns.js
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

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
    	if (pbSuccess){
    		var embCaseMng = app.lookup("embapp_CASE_MNG");
            if (embCaseMng.hasAppMethod("doList")) {
                embCaseMng.callAppMethod("doList", app.lookup("dsCaseMng").getRowDataRanged());
            }

            var embSprtSrvc = app.lookup("embapp_SPRT_SRVC");
            if (embSprtSrvc.hasAppMethod("doList")) {
                embSprtSrvc.callAppMethod("doList", app.lookup("dsSprtSrvc").getRowDataRanged());
            }

            var embCaseMng1 = app.lookup("embapp_CASE_MNG_01");
            if (embCaseMng1.hasAppMethod("doList")) {
                embCaseMng1.callAppMethod("doList", app.lookup("dsCaseMng1").getRowDataRanged());
            }

            var embSprtSrvc1 = app.lookup("embapp_SPRT_SRVC_01");
            if (embSprtSrvc1.hasAppMethod("doList")) {
                embSprtSrvc1.callAppMethod("doList", app.lookup("dsSprtSrvc1").getRowDataRanged());
            }

            var embCaseMng2 = app.lookup("embapp_CASE_MNG_02");
            if (embCaseMng2.hasAppMethod("doList")) {
                embCaseMng2.callAppMethod("doList", app.lookup("dsCaseMng2").getRowDataRanged());
            }

            var embSprtSrvc2 = app.lookup("embapp_SPRT_SRVC_02");
            if (embSprtSrvc2.hasAppMethod("doList")) {
                embSprtSrvc2.callAppMethod("doList", app.lookup("dsSprtSrvc2").getRowDataRanged());
            }

            var embCaseMng3 = app.lookup("embapp_CASE_MNG_03");
            if (embCaseMng3.hasAppMethod("doList")) {
                embCaseMng3.callAppMethod("doList", app.lookup("dsCaseMng3").getRowDataRanged());
            }

            var embSprtSrvc3 = app.lookup("embapp_SPRT_SRVC_03");
            if (embSprtSrvc3.hasAppMethod("doList")) {
                embSprtSrvc3.callAppMethod("doList", app.lookup("dsSprtSrvc3").getRowDataRanged());
            }

            var emb1388 = app.lookup("embapp_1388");
            if (emb1388.hasAppMethod("doList")) {
                emb1388.callAppMethod("doList", app.lookup("ds1388").getRowDataRanged());
            }

            var embEfectn = app.lookup("embapp_EFECTN");
            if (embEfectn.hasAppMethod("doList")) {
                embEfectn.callAppMethod("doList", app.lookup("dsEfectn").getRowDataRanged());
            }
    	}
    });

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
			embCaseMng.callAppMethod("setFieldLabel", "1. 사례관리")
		}
	})

	var embSprtSrvc = app.lookup("embapp_SPRT_SRVC");
	embSprtSrvc.ready(function(app) {
		if (embSprtSrvc.hasAppMethod("setFieldLabel")) {
			embSprtSrvc.callAppMethod("setFieldLabel", "2. 지원서비스", "(단위 : 건)")
		}
	})

	var embCaseMng1 = app.lookup("embapp_CASE_MNG_01");
    embCaseMng1.ready(function(app) {
        if (embCaseMng1.hasAppMethod("setFieldLabel")) {
            embCaseMng1.callAppMethod("setFieldLabel", "가. 사례관리")
        }
    })

    var embSprtSrvc1 = app.lookup("embapp_SPRT_SRVC_01");
    embSprtSrvc1.ready(function(app) {
        if (embSprtSrvc1.hasAppMethod("setFieldLabel")) {
            embSprtSrvc1.callAppMethod("setFieldLabel", "나. 지원서비스", "(단위 : 건)")
        }
    })

    var embCaseMng2 = app.lookup("embapp_CASE_MNG_02");
    embCaseMng2.ready(function(app) {
        if (embCaseMng2.hasAppMethod("setFieldLabel")) {
            embCaseMng2.callAppMethod("setFieldLabel", "가. 사례관리")
        }
    })

    var embSprtSrvc2 = app.lookup("embapp_SPRT_SRVC_02");
    embSprtSrvc2.ready(function(app) {
        if (embSprtSrvc2.hasAppMethod("setFieldLabel")) {
            embSprtSrvc2.callAppMethod("setFieldLabel", "나. 지원서비스", "(단위 : 건)")
        }
    })

    var embCaseMng3 = app.lookup("embapp_CASE_MNG_03");
    embCaseMng3.ready(function(app) {
        if (embCaseMng3.hasAppMethod("setFieldLabel")) {
            embCaseMng3.callAppMethod("setFieldLabel", "가. 사례관리")
        }
    })

    var embSprtSrvc3 = app.lookup("embapp_SPRT_SRVC_03");
    embSprtSrvc3.ready(function(app) {
        if (embSprtSrvc3.hasAppMethod("setFieldLabel")) {
            embSprtSrvc3.callAppMethod("setFieldLabel", "나. 지원서비스", "(단위 : 건)")
        }
    })

    var emb1388 = app.lookup("embapp_1388");
    emb1388.ready(function(app) {
        if (emb1388.hasAppMethod("setFieldLabel")) {
            emb1388.callAppMethod("setFieldLabel", "6. 1388전화상담", "(단위 : 건)")
        }
    })

    var embEfectn = app.lookup("embapp_EFECTN");
    embEfectn.ready(function(app) {
        if (embEfectn.hasAppMethod("setFieldLabel")) {
            embEfectn.callAppMethod("setFieldLabel", "7. 효과성 평가 및 서비스 만족도")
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