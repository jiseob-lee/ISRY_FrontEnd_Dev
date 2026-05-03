/************************************************
 * @파일명 : personelStatus.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 2. 28. 오후 2:39:12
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
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup() {
    
    util.Dialog.open(app, "appId", "appTitle", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            
        }
        
    });
}

/**
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmb1 = app.lookup("cmb1").value;
    var cmb2 = app.lookup("cmb2").value;
    var voDsOperInst = app.lookup("dsOperInst");
    
    voDsOperInst.forEachOfUnfilteredRows(function(row) {
        var yrFilter = false;
        var noFilter = false;
        var bizYrArr = row.getValue("BIZ_YR").split('|');
        var srvcExcnBizNoArr = row.getValue("SRVC_EXCN_BIZ_NO").split('|');
        
        for (var idx = 1; idx < bizYrArr.length; idx++) {
            var bizYr = bizYrArr[idx];
            if (bizYr == cmb1 || cmb1 == '')
                yrFilter = true;
        }
        
        for (var idx = 1; idx < srvcExcnBizNoArr.length; idx++) {
            var srvcExcnBizNo = srvcExcnBizNoArr[idx];
            if (srvcExcnBizNo == cmb2 || cmb2 == '')
                noFilter = true;
        }
        
        if (yrFilter && noFilter)
            row.setValue("FILTER", 'Y');
        else
            row.setValue("FILTER", 'N');
    });
    
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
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
            
            // 검색조건 초기설정
            onBtnResetClick(e);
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
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    var cmnDaterangePicker1 = app.lookup("cmnDaterangePicker1");
    
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb1");
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    if (app.lookup("cmb3").getItemCount() == 2)
        app.lookup("cmb3").selectItem(1);
    cmnDaterangePicker1.startDate = moment().subtract(1, 'months').format("YYYYMMDD");
    
    app.lookup("dsList").clear();
    util.Control.redraw(app, "grpSearch");
    app.lookup("cmb1").focus();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange( /* cpr.events.CSelectionEvent */ e) {
    setCmbInstFilter();
    var cmb2 = app.lookup("cmb2")
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else
        cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange2(e) {
    var cmb2 = e.control;
    var cmb4 = app.lookup("cmb4");
    var selectcmb2 = cmb2.value;
    var dsSemstr = app.lookup("dsSemstr");
    
    //과정에 맞는 학기 필터링
    dsSemstr.setFilter("SRVC_EXCN_BIZ_NO == '" + selectcmb2 + "'");
    
    var tmp = "value == ''";
    for (var idx = 0; idx < dsSemstr.getRowCount(); idx++) {
        if (tmp != "") {
            tmp = tmp + " || "
        }
        tmp = tmp + "value == " + dsSemstr.getValue(idx, "CMMNS_CD_VALUE");
    }
    
    cmb4.setFilter(tmp);
    if (cmb4.getItemCount() == 2)
        cmb4.selectItem(1);
    else if (!cmb4.getItemByValue(cmb4.value))
        cmb4.selectItem(0);
    
    setCmbInstFilter();
    
}