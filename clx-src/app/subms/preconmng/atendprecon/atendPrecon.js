/************************************************
 * @파일명 : iluMngAttendance.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 07. 오후 2:50:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var searchParam = null;

//=================================================================================
// [Function]
//================================================================================= 

function doList(psStatus) {
    
    var dmSearch = app.lookup("dmSearch");
    var dsList = app.lookup("dsList");
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        searchParam = dmSearch.getDatas();
        
        // 출석부 피벗 그리드를 그립니다.
        var vcAimsSattend = app.lookup("aimnsattendance1");
        if (ValueUtil.isNull(dmSearch.getValue("RESRCE_NO")) || ValueUtil.isNull(dsList.getValue(0, "CLASS_TIMECNT"))) {
            vcAimsSattend.viewStatisTotal = null;
        } else {
            vcAimsSattend.viewStatisTotal = dsList.getValue(0, "CLASS_TIMECNT") + "T";
        }
        vcAimsSattend.setup();
        app.lookup("comGridTitle1").rowCount = vcAimsSattend.getRowCount();
        app.lookup("comGridTitle1").redraw();
        
        app.lookup("cmnDaterangePicker1").focus();
        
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
    var cmbBizYr = app.lookup("cmbBizYr").value;
    var cmbSrvcExcn = app.lookup("cmb3").value;
    var voDsOperInst = app.lookup("dsInst");
    
    voDsOperInst.forEachOfUnfilteredRows(function(row) {
        var yrFilter = false;
        var noFilter = false;
        var bizYrArr = row.getValue("BIZ_YR").split('|');
        var srvcExcnBizNoArr = row.getValue("SRVC_EXCN_BIZ_NO").split('|');
        
        for (var idx = 1; idx < bizYrArr.length; idx++) {
            var bizYr = bizYrArr[idx];
            if (bizYr == cmbBizYr)
                yrFilter = true;
        }
        
        for (var idx = 1; idx < srvcExcnBizNoArr.length; idx++) {
            var srvcExcnBizNo = srvcExcnBizNoArr[idx];
            if (srvcExcnBizNo == cmbSrvcExcn || cmbSrvcExcn == '')
                noFilter = true;
        }
        
        if (yrFilter && noFilter)
            row.setValue("FILTER", 'Y');
        else
            row.setValue("FILTER", 'N');
    });
    
    var cmb1 = app.lookup("cmb1");
    
    if (cmb1.getItemCount() == 2)
        cmb1.selectItem(1);
    else if (!cmb1.getItemByValue(cmb1.value))
        cmb1.selectItem(0);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            onBtnSearchClear(e);
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 header-click 이벤트 발생 시 호출.
 * 헤더 아이템 클릭시 발생하는 이벤트(e.userData key : date, day)
 */
function onAimnsattendance1HeaderClick(e) {
    var aimnsattendance1 = e.control;
    var dmDtlParam = app.lookup("dmDtlParam");
    var instType = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");
    var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK");
    
    /**@type String*/
    var vsDate = e.userData.date;
    dmDtlParam.build(searchParam);
    dmDtlParam.setValue("ATNC_YMD", vsDate);
    
    var stdDay = moment();
    if (untTaskwk == 'U09')
        stdDay.subtract(7, "day");
    var stdMonth = stdDay.format("YYYYMM")
    
    if (instType != '6' && vsDate.substr(0, 6) < stdMonth) {
        util.Msg.alert(app, "INF-M000", "출석 수정 가능기간이 지났습니다.");
        return false;
    }
    
    var initValue = {
        date: vsDate,
        day: e.userData.day,
        param: dmDtlParam.getDatas()
    }
    var vsTitle = vsDate.substr(0, 4) + "년 " + vsDate.substr(4, 2) + "월 " + vsDate.substr(6, 2) + "일 출석부 수정"
    // 출석부 수정 팝업 호출
    util.Dialog.open(app, "app/subms/preconmng/atendprecon/atendReg", vsTitle, 1280, 760, function( /*cpr.events.CUIEvent*/ e) {
        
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
            
            if (returnValue) {
                app.lookup("dmSearch").build(searchParam);
                doList();
            }
        }
    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 detail-click 이벤트 발생 시 호출.
 * 출석부 아이템 클릭시 발생하는 이벤트(e.userData key : date(날짜),day(요일),name(이름),value(출석코드),label(출석명),reasonCode(사유코드),reasonNm(사유명))
 */
function onAimnsattendance1DetailClick(e) {
    var aimnsattendance1 = e.control;
    
    var initValue = e.userData;
    
    // 사유 코드있을경우 증빙서류 팝업 호출
    if (!ValueUtil.isNull(initValue["reasonCode"])) {
        util.Dialog.open(app, "app/subms/preconmng/atendprecon/atendPopup1", "사유에 대한 증빙서류", 700, 250, function( /*cpr.events.CUIEvent*/ e) {
            
            // returnValue 처리
            
        }, initValue);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    var voDmSearch = app.lookup("dmSearch");
    
    if (ValueUtil.isNull(voDmSearch.getValue("BIZ_YR"))) {
        util.Msg.alert(app, "WRN-M001", "사업연도");
        return false;
    }
    if (ValueUtil.isNull(voDmSearch.getValue("SRVC_EXCN_BIZ_NO"))) {
        util.Msg.alert(app, "WRN-M001", "서비스실행사업");
        return false;
    }
    if (voDmSearch.getValue("INST_NO") == '') {
        util.Msg.alert(app, "WRN-M001", "교육기관");
        return false;
    }
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmbResrce = app.lookup("cmb2");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    
    var vcAimsSattend = app.lookup("aimnsattendance1");
    
    util.DataMap.reset(app, "dmSearch");
    
    if (app.lookup("cmbBizYr").getItemByValue(moment().year()))
        app.lookup("cmbBizYr").selectItemByValue(moment().year());
    else
        app.lookup("cmbBizYr").selectItem(0);
    app.lookup("cmnDaterangePicker1").startDate = moment().startOf("months").format("YYYYMMDD");
    app.lookup("cmnDaterangePicker1").endDate = moment().endOf('months').format("YYYYMMDD");
    if (app.lookup("cmb1").getItemCount() == 2)
        app.lookup("cmb1").selectItem(1);
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    
    util.Control.redraw(app, "grpSearch");
    
    util.DataSet.clear(app, "dsList");
    vcAimsSattend.setup();
    app.lookup("comGridTitle1").rowCount = vcAimsSattend.getRowCount();
    
    app.lookup("cmbBizYr").focus();
    
}

/*
 * 사용자 정의 컨트롤에서 range-before-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 before-value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDaterangePicker1RangeBeforeValueChange3(e) {
    var cmnDaterangePicker1 = e.control;
    
    if (DateUtil.getDiffDay(e.userData["startDate"], e.userData["endDate"]) > 60) {
        util.Msg.alert(app, "WRN-M009", ["조회기간", "60일"]);
        e.preventDefault();
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb2 = e.control;
    var cmb1 = app.lookup("cmb1");
    var cmb3 = app.lookup("cmb3");
    
    if (cmb2.value){
        cmb3.selectItemByValue(cmb2.getSelectionFirst().row.getValue("SRVC_EXCN_BIZ_NO"));
        cmb1.selectItemByValue(cmb2.getSelectionFirst().row.getValue("INST_NO"));
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbBizYrSelectionChange(e) {
    var cmbResrce = app.lookup("cmb2");
    var cmbExcnBiz = app.lookup("cmb3");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
        
    setCmbInstFilter();
    
    if (cmbExcnBiz.getItemCount() == 2)
        cmbExcnBiz.selectItem(1);
    else if (!cmbExcnBiz.getItemByValue(cmbExcnBiz.value))
        cmbExcnBiz.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e) {
    var cmbResrce = app.lookup("cmb2");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
        
    setCmbInstFilter();
}