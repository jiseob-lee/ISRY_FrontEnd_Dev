/************************************************
 * @파일명 : slfrlSubsidList.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 3. 16. 오전 10:05:30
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
        app.lookup("cmb4").focus();
        if (pbSuccess) {
            
            // 데이터에 따라 그리드 컬럼 visible 처리
            setVisibleColumn();
            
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
 * 조회된 피벗데이터에 따른 그리드 컬럼 visible 처리
 */
function setVisibleColumn() {
    
    var vcGrdList = app.lookup("grdList");
    var voDsList = app.lookup("dsList");
    var vsSearchMonth = app.lookup("cmb1").getSelectionFirst().label;
    var vaNullColNm = [];
    
    // 컬럼 visible 초기화
    vcGrdList.detail.getCellIndices().forEach(function(cellIdx) {
        vcGrdList.columnVisible(cellIdx, true);
    });
    
    if (vsSearchMonth == "전체") {
        // 컬럼 전체의 데이터가 null인 값을 체크하여 컬럼 visible 처리
        
        voDsList.getRowDataRanged().forEach(function(rowData) {
            
            if (vaNullColNm.length > 0) {
                vaNullColNm = vaNullColNm.filter(function(colNm) {
                    if (rowData[colNm] == 0) rowData[colNm] = null;
                    return ValueUtil.isNull(rowData[colNm]);
                });
            } else {
                vaNullColNm = voDsList.getColumnNames().filter(function(colNm) {
                    if (rowData[colNm] == 0) rowData[colNm] = null;
                    return ValueUtil.isNull(rowData[colNm]);
                });
            }
        });
    } else {
        
        vaNullColNm = voDsList.getColumnNames().filter(function(colNm) {
            var vsColInfo = voDsList.getHeader(colNm).getInfo();
            
            if (!ValueUtil.isNull(vsColInfo) && vsColInfo != vsSearchMonth) {
                return colNm;
            }
        });
    }
    
    vaNullColNm.forEach(function(colNm) {
        if (colNm.split("_")[0] == "RATE") {
            var vnCellIdx = vcGrdList.getCellIndex(colNm)
            vcGrdList.columnVisible(vnCellIdx - 1, false);
            vcGrdList.columnVisible(vnCellIdx, false);
        }
    });
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(initValue) {
    
    util.Dialog.open(app, "app/aimns/opermgmt/slfrlPopup", "자립장려금 신청 상세", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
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
                doList("save");
            }
        }
        
    }, initValue);
}

/**
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmb4 = app.lookup("cmb4").value;
    var voDsOperInst = app.lookup("dsInst");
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
    
    var cmb2 = app.lookup("cmb2");
    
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
            
            onBtnResetClick(e);
            
        }
    });
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb4");
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    
    util.Control.redraw(app, "grpSearch");
    
    app.lookup("cmb4").focus();
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    var cmb2 = app.lookup("cmb2");
    var cmb4 = app.lookup("cmb4");
    
    if (ValueUtil.isNull(cmb4.value)) {
        util.Msg.alert(app, "WRN-M001", "사업연도");
        return false;
    }
    if (ValueUtil.isNull(cmb2.value)) {
        util.Msg.alert(app, "WRN-M001", "훈련기관");
        return false;
    }
    doList();
}

/*
 * 그리드에서 rowgroup-click 이벤트 발생 시 호출.
 * Grid의 RowGroup 클릭시 발생하는 이벤트.
 */
function onGrdListRowgroupClick( /* cpr.events.CGridMouseEvent */ e) {
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    // 실제 클릭된 cellIndex로 column 반환
    var dmDtlParam = app.lookup("dmDtlParam");
    var voCol = grdList.getRowGroup("PVSN_RESRCE_NM", "gfooter").getColumn(e.cellIndex);
    var vcCtrl = voCol.control;
    
    if (vcCtrl instanceof cpr.controls.Button) {
        
        // 바인딩 컬럼명을 반환받기 위한 colIndex 반환        
        var vnColIdx = voCol.colIndex;
        var vsColNm = grdList.detail.getColumn(vnColIdx).columnName;
        var vnCostSum = e.rowgroup.getSum(vsColNm);
        
        if (vnCostSum == 0) return;
        
        var instNo = util.DataSet.getValue(app, "dsList", e.rowgroup.startRowIndex, "INST_NO");
        var resrceNo = util.DataSet.getValue(app, "dsList", e.rowgroup.startRowIndex, "RESRCE_NO");
        
        var month = vnColIdx / 2 - 2;
        if (month < 10)
            month = '0' + month;
        var yearMonth = util.DataSet.getValue(app, "dsList", e.rowgroup.startRowIndex, "BIZ_YR") + month;
        
        dmDtlParam.setValue("INST_NO", instNo);
        dmDtlParam.setValue("RESRCE_NO", resrceNo);
        dmDtlParam.setValue("GIVE_YM", yearMonth);
        dmDtlParam.setValue("GIVE_AMT", vnCostSum);
        
        var initValue = {
            type: "CREATE",
            param: dmDtlParam.getDatas()
        }
        util.Submit.send(app, "subCheck", function(pbSuccess) {
            if (pbSuccess) {
                var msg = app.lookup("subCheck").getMetadata("msg");
                if (msg == "")
                    openDetailPopup(initValue);
                else
                    util.Msg.alert(app, msg);
            }
        });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    var cmb1 = app.lookup("cmb1");
    var cmb4 = e.control;
    var dsMonth = app.lookup("dsMonth");
    
    dsMonth.resetCondition();
    for (var idx = 1; idx <= 12; idx++) {
        if (idx < 10)
            dsMonth.setValue(idx - 1, "YM", cmb4.value + "0" + idx);
        else dsMonth.setValue(idx - 1, "YM", cmb4.value + idx);
    }
    dsMonth.setFilter("YM <= " + moment().format('YYYYMM'));
    
    setCmbInstFilter();
    
    cmb1.selectItem(0);
    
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
function onCmb2SelectionChange(e) {
    
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else
        cmb3.selectItem(0);
}