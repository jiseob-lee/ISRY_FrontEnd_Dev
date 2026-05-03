/************************************************
 * @파일명 : bgtPrfmncAllList.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 5. 20. 오전 9:19:26
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim.Myeong.Hee
 *  - 스크립트 : Lee.Seoung.Jae
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var searchFlag = false;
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
        if (pbSuccess) {
            onComBtnSearch1Clear(e);
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/**
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmb4 = app.lookup("cmb1").value;
    var voDsOperInst = app.lookup("dsOperInst");
    if (cmb4 == '') {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            row.setValue("FILTER", 'N');
        });
    } else {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            var filter = false;
            var bizYrArr = row.getValue("BIZ_YR").split('|');
            
            for (var idx = 1; idx < bizYrArr.length; idx++) {
                var bizYr = bizYrArr[idx];
                if (bizYr == cmb4 || cmb4 == '')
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

/*
 * 그리드 헤더의 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    var bgtImplClSeCd = btn1.userAttr("BGT_IMPL_CL_SE_CD");
    var dsList = app.lookup("dsList");
    var jsonList = new Object();
    jsonList.BIZ_YR = dsList.getValue(0, "BIZ_YR");
    jsonList.INST_NO = dsList.getValue(0, "INST_NO");
    jsonList.RESRCE_NO = dsList.getValue(0, "RESRCE_NO");
    jsonList.POPHOST = "bgtPrfmncAllList";
    jsonList.BGT_IMPL_CL_SE_CD = bgtImplClSeCd;
    if (app.lookup("cmbResrceNo").value == null || app.lookup("cmbResrceNo").value == '' || searchFlag == false) {
        util.Msg.alert(app, "상세조회 하려면 과정명을 선택 후 조회버튼을 눌러 조회해야 합니다.", null, null, "알림");
        return false;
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
        host: 'allList',
        selectedData: jsonList,
        popHost: "bgtPrfmncAllList"
    }, {});
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    var comBtnSearch1 = e.control;
    var cmb1 = app.lookup("cmb1").value
    if (cmb1 == '') {
        util.Msg.alert(app, "WRN-M001", "사업연도");
        return false;
    }
    var cmbInstNo = app.lookup("cmbInstNo").value
    if (cmbInstNo == '') {
        util.Msg.alert(app, "WRN-M001", "기관");
        return false;
    }
    searchFlag = true;
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb1 = e.control;
    setCmbInstFilter();
    var cmbResrceNo = app.lookup("cmbResrceNo");
    if (cmbResrceNo.getItemCount() == 2)
        cmbResrceNo.selectItem(1);
    else if (!cmbResrceNo.findItem({
            value: cmbResrceNo.value
        }))
        cmbResrceNo.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbInstNoSelectionChange2(e) {
    var cmbInstNo = e.control;
    //    if (!cmbInstNo.value) {
    //        app.lookup("dsResrce").setFilter("BIZ_YR == " + app.lookup("cmb1").value);
    //    } else {
    //        app.lookup("dsResrce").setFilter("BIZ_YR == " + app.lookup("cmb1").value + " && INST_NO == " + cmbInstNo.value);
    //    }
    
    var cmbResrceNo = app.lookup("cmbResrceNo");
    
    if (cmbResrceNo.getItemCount() == 2)
        cmbResrceNo.selectItem(1);
    else
        cmbResrceNo.selectItem(0);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    var comBtnSearch1 = e.control;
    var cmbBizYr = app.lookup("cmb1");
    
    util.DataMap.reset(app, "dmSearch");
    
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    //    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbResrceNoSelectionChange(e){
    var cmbResrceNo = e.control;
    searchFlag = false;
}
