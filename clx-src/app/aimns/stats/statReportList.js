/************************************************
 * @파일명 : test.js
 * @프로그램명 :  
 * @작성자 : Lee.Sung.Woo
 * @작성일자: 2022. 5. 18. 오후 3:36:01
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
            var dsStudntSlctList = app.lookup("dsReportStatsStudntSlctList");
            var dayList = ['일', '월', '화', '수', '목', '금', '토'];
            
            for (var idx = 0; idx < dsStudntSlctList.getRowCount(); idx++) {
                var a = dsStudntSlctList.getValue(idx, "PVSN_BGNG_YMD").replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');
                var b = dsStudntSlctList.getValue(idx, "PVSN_END_YMD").replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');
                var c = dayList[new Date(a).getDay()];
                var d = dayList[new Date(b).getDay()];
                dsStudntSlctList.setValue(idx, "PVSN_PRD_YMD", a + "(" + c + ") ~ " + b + "(" + d + ")");
            }
            dsStudntSlctList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            
            //2022년이면 특화교육이 있고 진로설계, 취업지원, 자립역량이 없음. 그 외는 반대로 풀어놓음(임시)
            if (app.lookup("cmb1").value <= '2022') {
                app.lookup("grdList").columnVisible(10, false);
                app.lookup("grdList").columnVisible(11, false);
                app.lookup("grdList").columnVisible(12, false);
                app.lookup("grdList").columnVisible(13, true);
                app.lookup("grdList").columnVisible(14, true);
                app.lookup("grdList").columnVisible(15, false);
            } else {
                app.lookup("grdList").columnVisible(10, true);
                app.lookup("grdList").columnVisible(11, true);
                app.lookup("grdList").columnVisible(12, true);
                app.lookup("grdList").columnVisible(13, false);
                app.lookup("grdList").columnVisible(14, false);
                app.lookup("grdList").columnVisible(15, true);
            }
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            app.lookup("grdList").redraw();
            app.lookup("grpData").redraw();
        }
    });
}

/**
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    
    var cmb2 = app.lookup("cmb2");
    var cmb1 = app.lookup("cmb1").value;
    var voDsOperInst = app.lookup("dsInst");
    
    if (cmb2.getItemCount() == 1) {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            row.setValue("FILTER", 'Y')
        });
    } else if (cmb1 == '') {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            
            row.setValue("FILTER", 'N');
        });
    } else {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            var yrFilter = false;
            var bizYrArr = row.getValue("BIZ_YR").split('|');
            
            for (var idx = 1; idx < bizYrArr.length; idx++) {
                var bizYr = bizYrArr[idx];
                if (bizYr == cmb1 || cmb1 == '')
                    yrFilter = true;
            }
            
            if (yrFilter)
                row.setValue("FILTER", 'Y');
            else
                row.setValue("FILTER", 'N');
        });
    }
    
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.findItem({
            value: cmb2.value
        }))
        cmb2.selectItem(0);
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
            var cmb2 = app.lookup("cmb2");
            
            if (cmb2.getItemCount() != 1)
                cmb2.addItem(new cpr.controls.Item("전체", ""));
            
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
    
    var cmb1 = app.lookup("cmb1").value
    if (cmb1 == '') {
        util.Msg.alert(app, "WRN-M001", "사업연도");
        return false;
    }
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
    
    app.lookup("grpSearch").redraw();
    app.lookup("cmb1").focus();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb3 = app.lookup("cmb3");
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.findItem({
            value: cmb3.value
        }))
        cmb3.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb1 = e.control;
    var cmb3 = app.lookup("cmb3");
    
    setCmbInstFilter();
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.findItem({
            value: cmb3.value
        }))
        cmb3.selectItem(0);
}