/************************************************
 * @파일명 : crseStats.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2023. 2. 14. 오후 2:28:43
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
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            columnAdd();
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 피봇데이터셋 및 동적그리드 생성
 */
function columnAdd() {
    var dsSrvcStats = app.lookup("dsSrvcStats");
    var dsSrvcStatsPivot = app.lookup("dsSrvcStatsPivot");
    var voGrd1 = app.lookup("grd1");
    
    // 동적으로 생성한 컬럼 그리드에서 삭제(그리드 초기화)
    voGrd1.resetGrid();
    
    // 동적으로 생성한 데이터 셋 컬럼 삭제(데이터셋 초기화)
    for (var i = 0; i < dsSrvcStats.getColumnNames().length; i++) {
        if (dsSrvcStats.getColumnNames()[i].substr(0, 3) == "col")
            dsSrvcStats.deleteColumn(dsSrvcStats.getColumnNames()[i]);
    }
    
    var resrceCnt = dsSrvcStatsPivot.getConditionalRowCount("CASE_MNG_VIEW == 'SUM'");
    var trprCnt = dsSrvcStats.getRowCount();
    
    for (var idx = 0; idx < resrceCnt; idx++) {
        var grdColNm = dsSrvcStatsPivot.getValue(idx, "PVSN_RESRCE_NM");
        var dsColNm = "col" + dsSrvcStatsPivot.getValue(idx, "RESRCE_NO");
        if (dsSrvcStatsPivot.getValue(idx, "RESRCE_NO") == "SUM")
            dsColNm = "SUM";
        dsSrvcStats.addColumn(new cpr.data.header.DataHeader(dsColNm, cpr.data.tabledata.DataType.NUMBER));
        
        for (var idx2 = 0; idx2 < trprCnt; idx2++) {
            var Expr = "getValue(\"RESRCE_NO\") == '" + dsSrvcStatsPivot.getValue(idx, "RESRCE_NO") + "' && getValue(\"CASE_MNG_VIEW\") =='" + dsSrvcStats.getValue(idx2, "CASE_MNG_VIEW") + "'";
            var row = dsSrvcStatsPivot.findUnfilteredFirstRow(Expr);
            if (row)
                dsSrvcStats.setValue(idx2, dsColNm, row.getValue("NOPE"));
        }
        
        var grdCellIdx = voGrd1.header.getCellIndices();
        var grdColCnt = grdCellIdx.length;
        
        if (dsColNm != "SUM")
            voGrd1.addColumn({
                columnLayout: [{
                    width: "150px"
                }],
                header: [{
                    constraint: {
                        rowIndex: 0,
                        colIndex: grdColCnt,
                        colSpan: 1,
                        rowSpan: 1
                    },
                    configurator: function(cell) {
                        cell.text = grdColNm;
                    }
                }],
                detail: [{
                    constraint: {
                        rowIndex: 0,
                        colIndex: grdColCnt
                    },
                    configurator: function(cell) {
                        cell.columnName = dsColNm;
                        cell.style.css({
                            "text-align": "right"
                        });
                    }
                }]
                
            });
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
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            onBtnResetClick();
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
    var cmb1 = app.lookup("cmb1");
    var cmb2 = app.lookup("cmb2");
    var cmb3 = app.lookup("cmb3");
    
    util.DataMap.reset(app, "dmSearch");
    
    app.lookup("rdb1").selectItem(0);
    app.lookup("rdb2").selectItem(0);
    if (cmb1.getItemCount() == 2)
        cmb1.selectItem(1);
    if (cmb2.getItemByValue(moment().year()))
        cmb2.selectItemByValue(moment().year());
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e) {
    var cmb3 = e.control;
    var cmb1 = app.lookup("cmb1");
    var cmb2 = app.lookup("cmb2");
    
    if (cmb3.value) {
        cmb2.selectItemByValue(cmb3.getSelectionFirst().row.getValue("BIZ_YR"), false);
        cmb1.selectItemByValue(cmb3.getSelectionFirst().row.getValue("INST_NO"), false);
    }
}