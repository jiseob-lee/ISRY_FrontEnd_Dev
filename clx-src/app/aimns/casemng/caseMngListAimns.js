/************************************************
 * @파일명 : caseMngListAimns.js
 * @프로그램명 :
 * @작성자 : Lee.SangHoon
 * @작성일자: 2023. 8. 4. 오후 1:26:07
 * @수정로그 :
 * [일자, 수정자] 내용
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Function]
//=================================================================================

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess) {
		if (pbSuccess) {

			util.Control.setFocus(app, "ipb2");

			util.Control.redraw(app, "grpData");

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

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

	util.Control.redraw(app, "grpSearch");

	// 권한에 따른 버튼 visible 처리
	if (userInfo["REG_BUTTON_USE_YN"] = "Y") { // 등록 권한 없음
		util.Control.setVisible(app, true, "btnInsert");
	}

	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			util.Submit.send(app, "subOnload2", function(pbSuccess2) {
				if (pbSuccess2) {
					onBtnResetClick();
					util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
				}
			});
		}
	});

}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {

	// 조회조건 유효성 체크
	if (!util.validate(app, "grpSearch")) return false;

	var cmnDaterangePicker2 = app.lookup("cmnDaterangePicker2");

	if ((cmnDaterangePicker2.startDate || cmnDaterangePicker2.endDate) && !(cmnDaterangePicker2.startDate && cmnDaterangePicker2.endDate)) {
		util.Msg.alert(app, "INF-M000", "이수기간은 시작일과 종료일 모두 입력이 되어야 합니다.");
		return;
	}

	var dmPage = app.lookup("dmPageInfo");
	dmPage.setValue("pageNo", 1);

	util.Control.redraw(app, ["comPageIndex1"]);

	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {

	// 1. 검색조건을 담은 데이터map 초기화
	util.DataMap.reset(app, "dmSearch");

	// 2.검색조건 등록일자 값 셋팅 ( 현재날짜 기준 from 현재날짜 기준 2주전 to 현재날짜)
	var voDsMap = app.lookup("dmSearch");
	voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(12, 0)['startDate']);
	voDsMap.setValue("END_DATE", DateUtil.getFewMonthAgoDate(12, 0)['endDate']);

	// 3. 검색조건 컨트롤 갱신
	util.Control.redraw(app, "grpSearch");

	util.Control.setFocus(app, "ipb2");
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e) {
	var sipb2 = e.control;

	var dmSearch = app.lookup("dmSearch");
	dmSearch.setValue("INST_NO", "");
	dmSearch.setValue("INST_NM", "");

	util.Control.redraw(app, "grpSearch");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e) {
	var sipb2 = e.control;

	util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "기관검색", 1200, 600, function(e) {

		var dialog = e.control;
		var voReturnVal = dialog.returnValue;

		if (!ValueUtil.isNull(voReturnVal)) {
			var dmSearch = app.lookup("dmSearch");
			dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); //기관번호
			dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM")); //기관명
		}

		util.Control.redraw(app, "grpSearch");
	});
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
	var cmb1 = e.control;
	console.log(cmb1.value);
	var dsCasePrgrsSttsSeCd = app.lookup("dsCasePrgrsSttsSeCd");
	dsCasePrgrsSttsSeCd.setFilter("UP_CMMNS_CD_VALUE == '" + cmb1.value + "'");
	if (dsCasePrgrsSttsSeCd.getRowCount() == 1) {
		app.lookup("cmb13").selectItem(1);
	} else {
		app.lookup("cmb13").selectItem(0);
	}
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
	var comPageIndex1 = e.control;
	doList();
}

/*
 * "사례관리 대상자 등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick(e) {
	var btnInsert = e.control;
	util.openMainMenu(app, "app/itgcm/casemng/case/caseRegInsert", "사례관리 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
	    if (typeof pcEmb.isFloated == "function") {
    		pcEmb.ready(function() {
    			pcEmb.setAppProperties({
    				"type": "CREATE"
    			});
    		})
		} else {
		    pcEmb.setAppProperties({
                "type": "CREATE"
            });
		} 
	});
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e) {
	var grdList = e.control;

	if (userInfo["DTL_INQ_BUTTON_USE_YN"] != "Y") { // 상세보기 권한 없음
		util.Msg.alert(app, "상세보기 권한이 없습니다.");
		return;
	}
	/**
	 * @type cpr.controls.Grid
	 */
	var grdList = e.control;
	var vnRowData = grdList.getSelectedRow().getRowData();

	util.openMainMenu(app, "app/itgcm/casemng/case/caseRegInsert", "사례관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
	    if (typeof pcEmb.isFloated == "function") {
    		pcEmb.ready(function() {
    			pcEmb.setAppProperties({
    				"type": "READ",
    				"data": vnRowData
    			});
    		})
		} else {
		    pcEmb.setAppProperties({
                "type": "READ",
                "data": vnRowData
            });
		}
	});
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb10SelectionChange(e) {
	var cmb4 = app.lookup("cmb4");

	if (cmb4.getItemCount() == 2)
		cmb4.selectItem(1);
	else if (!cmb4.getItemByValue(cmb4.value))
		cmb4.selectItem(0);
}
