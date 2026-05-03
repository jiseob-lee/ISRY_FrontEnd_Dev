/************************************************
 * @파일명 : bgtPrfmncList.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 5. 19. 오후 3:04:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim.Myeong.Hee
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
        app.lookup("cmb1").focus();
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
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmb1 = app.lookup("cmb1").value;
    var voDsOperInst = app.lookup("dsOperInst");
    if (cmb1 == '') {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            row.setValue("FILTER", 'N');
        });
    } else {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            var filter = false;
            var bizYrArr = row.getValue("BIZ_YR").split('|');
            
            for (var idx = 1; idx < bizYrArr.length; idx++) {
                var bizYr = bizYrArr[idx];
                if (bizYr == cmb1 || cmb1 == '')
                    filter = true;
            }
            
            if (filter)
                
                row.setValue("FILTER", 'Y');
            else
                row.setValue("FILTER", 'N');
        });
    }
    
    var cmbInstNo = app.lookup("cmbInstNo");
    
    if (cmbInstNo.getItemCount() == 2)
        cmbInstNo.selectItem(1);
    else if (!cmbInstNo.findItem({
            value: cmbInstNo.value
        }))
        cmbInstNo.selectItem(0);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var cmb1 = app.lookup("cmb1");
    
    /*공통 서비스 호출 (공통코드, 현재일자)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            //TODO 추후 하위로 바뀌어야 한다면 여기 바꾸기
            //            if((loginInfo.getUserInfo(app, "GROUP_AUTHRT_SE_CD") == '310' || loginInfo.getUserInfo(app, "GROUP_AUTHRT_SE_CD") == '320')
            //                     && loginInfo.getUserInfo(app,"INST_TYPE_SE_CD") == '6'){
            app.lookup("btnAdd3").visible = true;
            //            }else if((loginInfo.getUserInfo(app, "GROUP_AUTHRT_SE_CD") == '310' 
            //                    || loginInfo.getUserInfo(app, "GROUP_AUTHRT_SE_CD") == '320'
            //                    || loginInfo.getUserInfo(app, "GROUP_AUTHRT_SE_CD") == '330')
            //                    && loginInfo.getUserInfo(app, "INST_TYPE_SE_CD") == '8'){
            //                app.lookup("btnAdd3").visible = true;
            //            }else{
            //                app.lookup("btnAdd3").visible = false;
            //            }
            onBtnResetClick(e);
            //            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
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
    
    //    var cmb1 = app.lookup("cmb1").value
    //    if (cmb1 == '') {
    //        util.Msg.alert(app, "WRN-M001", "사업연도");
    //        return false;
    //    }
    //    var cmbInstNo = app.lookup("cmbInstNo").value
    //    if (cmbInstNo == '') {
    //        util.Msg.alert(app, "WRN-M001", "기관");
    //        return false;
    //    }
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb1");
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    
    app.lookup("cmb1").focus();
    //util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
}

/*
 * "예산실적 등록" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e) {
    var btnAdd3 = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    util.Dialog.open(app, "app/aimns/opermgmt/bgtPrfmncPopup", "예산실적 등록", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var isSave = dialog.returnValue;
        if (isSave) {
            doList("save");
        }
    }, {
        mode: "add"
    }, {});
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e) {
    var grdList = e.control;
    var selectedData = grdList.getSelectedRow().getRowData();
    
    if (userInfo["DTL_INQ_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "상세조회 권한이 없습니다.");
        return;
    }
    
    util.Dialog.open(app, "app/aimns/opermgmt/bgtPrfmncPopup", "예산실적 관리", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var isSave = dialog.returnValue;
        if (isSave) {
            doList("save");
        }
    }, {
        mode: "read",
        selectedData: selectedData,
        popHost: "bgtPrfmncList"
        
    }, {});
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiBizYrValueChange(e) {
    var dtiBizYr = e.control;
    setCmbInstFilter();
    var cmbResrceNo = app.lookup("cmbResrceNo");
    if (cmbResrceNo.getItemCount() == 2)
        cmbResrceNo.selectItem(1);
    else if (!cmbResrceNo.findItem({
            value: cmbResrceNo.value
        }))
        cmbResrceNo.selectItem(0);
    //    app.lookup("dsResrce").setFilter("BIZ_YR == " + dtiBizYr.value);
    //    app.lookup("dsOperInst").setFilter("BIZ_YR == " + dtiBizYr.value);
    //    app.lookup("cmbResrceNo").selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbInstNoSelectionChange(e) {
    var cmbInstNo = e.control;
    
    //    if(!cmbInstNo.value){
    //        app.lookup("dsResrce").setFilter("BIZ_YR == " + app.lookup("cmb1").value);
    //    }else{
    //        app.lookup("dsResrce").setFilter("BIZ_YR == " + app.lookup("cmb1").value + " && INST_NO == " + cmbInstNo.value);
    //    }
    var cmbResrceNo = app.lookup("cmbResrceNo");
    
    if (cmbResrceNo.getItemCount() == 2)
        cmbResrceNo.selectItem(1);
    else
        cmbResrceNo.selectItem(0);
    
}