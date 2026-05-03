/************************************************
 * excelUploadDialog.js
 * Created at 2022. 3. 25. 오전 11:17:04.
 *
 * @author You Minsang
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();

/** @type cpr.controls.Grid */
var moTargetGrid = null;
var msUploadType = null;
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 엑셀 업로드용 그리드를 그립니다.
 */
function setGridExlInit(psInitValue) {
    
    var _app = moTargetGrid.getAppInstance();
    
    var vcTargetGrid = moTargetGrid;
    var voTargetGridConfig = vcTargetGrid.getInitConfig();
    
    var vcGridExl = app.lookup("grdExl");
    /**@type cpr.controls.gridpart.GridConfig*/
    var voGridExlConfig = {};
    
    //console.log("starting.....");
    
    var dsHeaderColumns = app.lookup("dsHeaderColumns");
    var dmColumn = app.lookup("dmColumn");
    var vaColWidth = [];
    var dColumn, hColumn;
    var findRows, findRows2;
    
    var voDetail = {};
    
    //console.log("moTargetGrid.detail.cellCount", moTargetGrid.detail.cellCount);
    //console.log("voTargetGridConfig.columns.length", voTargetGridConfig.columns.length);
    for (var i = 0, len = moTargetGrid.detail.cellCount; i < len; i++) {
        dColumn = moTargetGrid.detail.getColumn(i);
        //console.log(i, dColumn.columnName);
        if (dColumn.columnType == "rowindex" || dColumn.columnType == "checkbox") continue;
        if (dColumn.columnName == null || dColumn.columnName == "") continue;
        if (dColumn.controlType == "button") continue;
        
        //숨김컬럼 제외
        /** @type cpr.controls.gridpart.GridColumn */
        var vbShowHiddenColumns = ValueUtil.fixBoolean(psInitValue.showHiddenColumns);
        hColumn = util.Grid.getHeaderColumn(_app, moTargetGrid.id, dColumn.columnName);
        var vnLastHColIdx = hColumn.length - 1;
        
        if (hColumn == null || hColumn.length < 1) continue;
//        if (vbShowHiddenColumns == false || vbShowHiddenColumns == '') {
//            if (hColumn[vnLastHColIdx].visible === false) continue;
//        }
        
        //헤더 컬럼 콤보박스 아이템으로 추가
        findRows = dsHeaderColumns.findAllRow("CODE=='" + dColumn.columnName + "'");
        if (findRows == null || findRows.length < 1 && hColumn[vnLastHColIdx].getText() != null) {
            dsHeaderColumns.addRowData({
                "CODE_NM": hColumn[vnLastHColIdx].getText(),
                "CODE": dColumn.columnName
            });
        }
        
        var vsColWidth = voTargetGridConfig.columns[i];
        vaColWidth.push(vsColWidth);
    }
    
    //console.log("vaColWidth", vaColWidth);
    
    //디폴트 헤더컬럼 지정
    for (var i = 0, len = dsHeaderColumns.getRowCount(); i < len; i++) {
        var newCol = new cpr.data.header.DataHeader("H_" + i, "string");
        dmColumn.addColumn(newCol, dsHeaderColumns.getValue(i, "CODE"));
    }
    
    //console.log("dmColumn", dmColumn.getDatas());
    
    /**
     * 그리드 헤더 cells 에 적용할 configurator를 설정합니다.
     * @param {Number} pnColIdx
     * @param {String} psColNm 컬럼명
     */
    function _setGridHeaderConfigurator(pnColIdx, psColNm) {
        
        var configurator = {
            "constraint": {
                "rowIndex": 0,
                "colIndex": pnColIdx
            },
            "configurator": function(cell) {
                
                if (pnColIdx == 0) {
                    cell.columnType = "checkbox";
                } else {
                    cell.sortable = false; // 정렬 사용 여부
                    cell.filterable = false; // 필터 사용 여부
                    
                    if (psInitValue["useColMove"]) {
                        cell.control = (function() {
                            var comboBox = new cpr.controls.ComboBox("cmbCol" + pnColIdx);
                            comboBox.bind("value").toDataMap(app.lookup("dmColumn"), "H_" + (pnColIdx - 1));
                            (function(comboBox_1) {
                                comboBox_1.addItem(new cpr.controls.Item("", ""));
                                comboBox_1.setItemSet(app.lookup("dsHeaderColumns"), {
                                    "label": "CODE_NM",
                                    "value": "CODE"
                                });
                            })(comboBox);
                            if (typeof onHeaderCmbSelectionChange == "function") {
                                comboBox.addEventListener("before-selection-change", onHeaderCmbSelectionChange);
                            }
                            
                            return comboBox;
                        })();
                    } else {
                        cell.text = psColNm;
                    }
                    
                }
            }
        }
        
        return configurator;
    }
    
    /**
     * 그리드 디테일 cells 에 적용할 configurator 를 설정합니다.
     * @param {Number} pnColIdx
     * @param {String} psColId 컬럼ID
     */
    function _setGridDetailConfigurator(pnColIdx, psColId) {
        var configurator = {
            "constraint": {
                "rowIndex": 0, // 그리드 디테일이 단일 행인 경우
                "colIndex": pnColIdx
            },
            "configurator": function(cell) {
                if (pnColIdx == 0) {
                    cell.columnType = "checkbox";
                } else {
                    cell.columnType = "normal";
                    cell.columnName = psColId;
                    cell.control = (function() {
                        var inputBox = new cpr.controls.InputBox("ipbCol" + pnColIdx);
                        inputBox.bind("value").toDataColumn(psColId);
                        return inputBox;
                    })();
                }
            }
        }
        return configurator;
    }
    
    // 체크박스 컬럼 width 추가
    vaColWidth.unshift({
        width: "40px"
    })
    
    // 그리드 Config 설정
    var voGridExlInitConfig = {
        dataSet: app.lookup("dsExcel"),
        autoFit: voTargetGridConfig.autoFit,
        columns: vaColWidth,
        header: {
            rows: [{
                height: "25px"
            }],
            cells: (function(paRowDatas) {
                
                var vaHeaderCells = [];
                vaHeaderCells.push(_setGridHeaderConfigurator(0, "checkBox"));
                
                paRowDatas.forEach(function(headerCol, idx) {
                    var vsColNm = headerCol.CODE_NM;
                    vaHeaderCells.push(_setGridHeaderConfigurator(idx + 1, vsColNm));
                });
                return vaHeaderCells;
            })(dsHeaderColumns.getRowDataRanged())
        },
        detail: {
            rows: [{
                height: "25px"
            }],
            cells: (function(paRowDatas) {
                var vaDetailCells = [];
                
                vaDetailCells.push(_setGridDetailConfigurator(0, "checkBox"));
                
                paRowDatas.forEach(function(rowData, idx) {
                    var vsColId = "cell" + idx;
                    vaDetailCells.push(_setGridDetailConfigurator(idx + 1, vsColId));
                });
                return vaDetailCells;
            })(dsHeaderColumns.getRowDataRanged())
        }
    }
    
    //console.log("voGridExlInitConfig", voGridExlInitConfig);
    
    // 그리드 init 설정
    vcGridExl.init(voGridExlInitConfig);
    
    //엑셀 헤더 Max-ROW의 정보를 찾아서, 요청 파라메터에 셋팅한다.
    //서버에서 엑셀 파일을 읽을 때, 데이터의 시작 ROW 위치를 찾기 위함
    var vnMaxHeaderRowIndex = 1;
    if (!ValueUtil.isNull(psInitValue.startRowIndex)) {
        vnMaxHeaderRowIndex = psInitValue.startRowIndex;
    } else {
        var hColmun;
        for (var i = 0, len = moTargetGrid.header.cellCount; i < len; i++) {
            hColumn = moTargetGrid.header.getColumn(i);
            if (hColumn == null) continue;
            
            if (vnMaxHeaderRowIndex < (hColumn.rowIndex + hColumn.rowSpan)) {
                vnMaxHeaderRowIndex = (hColumn.rowIndex + hColumn.rowSpan);
            }
        }
    }
    app.lookup("dmParam").setValue("startRowIndex", vnMaxHeaderRowIndex);
    
    //시작 컬럼 Cell 인덱스 지정
    if (!ValueUtil.isNull(psInitValue.startCellIndex)) {
        app.lookup("dmParam").setValue("startCellIndex", psInitValue.startCellIndex);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onHeaderCmbSelectionChange( /*cpr.events.CSelectionEvent*/ e) {
    var cmb1 = e.control;
    var grd = app.lookup("grdExl");
    
    var oldValue = e.oldSelection[0].value;
    var newValue = e.newSelection[0].value;
    
    if (oldValue == "" || newValue == "") return;
    
    grd.header.getCellIndices().forEach(function(idx) {
        var ctrlCmb = grd.header.getControl(idx);
        
        if (!ctrlCmb) return;
        
        if (ctrlCmb.value == newValue) {
            ctrlCmb.value = oldValue;
        }
    });
}

/**
 * 데이터를 부모창에 내려준다.(자료내려받기 버튼 클릭시 호출)
 */
function doCloseOk() {
    var grd = app.lookup("grdExl");
    if (grd.rowCount < 1) {
        util.Msg.alert(app, "입력된 데이터가 없습니다.");
        return;
    }
    
    var dmColumn = app.lookup("dmColumn");
    var vaColumNames = dmColumn.getColumnNames();
    
    //지정된 컬럼을 선택했는지 체크
    var vnHCnt = 0;
    vaColumNames.forEach(function( /* String */ item) {
        if (dmColumn.getValue(item) != "") {
            vnHCnt++;
        }
    });
    if (vnHCnt < 1) {
        util.Msg.alert(app, "적어도 한개 이상의 내려받을 대상 컬럼을 선택하셔야 합니다.");
        return;
    }
    
    //엑셀 그리드에 있는 데이터를 부모창 그리드에 내려준다.
    var dsExcel = app.lookup("dsExcel");
    var dmColumn = app.lookup("dmColumn");
    
    var vaColumnNames = dmColumn.getColumnNames();
    var vsDownOption = app.lookup("cmbDownOption").value;
    
    /** @type cpr.data.DataSet */
    var targetDataSet = moTargetGrid.dataSet;
    var vaTargetDataSetPkColumns = ValueUtil.split(targetDataSet.info, ",");
    var rowData = null;
    var dataColumnId = "";
    
    // 덮어쓰기일 경우 기존 데이터 제거
    if ((msUploadType == "select" && vsDownOption == "cover") || msUploadType == "overwrite") {
        for (var i = 0, len = targetDataSet.getRowCount(); i < len; i++) {
            targetDataSet.deleteRow(i);
        }
    }
    
    var grdExl = app.lookup("grdExl");
    var numbers = grdExl.getCheckRowIndices();
    
    for (var i = 0, len = dsExcel.getRowCount(); i < len; i++) {
    	if (numbers.indexOf(i) > -1) {
	        rowData = {};
	        
	        for (var j = 0, jlen = vaColumnNames.length; j < jlen; j++) {
	            dataColumnId = dmColumn.getValue(vaColumnNames[j]);
	            if (dataColumnId == null || dataColumnId == "") continue;
	            rowData[dataColumnId] = dsExcel.getValue(i, "cell" + vaColumnNames[j].replace("H_", ""));
	        }
	        targetDataSet.addRowData(rowData);
        }
    }
    
    moTargetGrid.getParent().redraw();
    
    app.close({
        complete: "Y"
    });
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    var initValue = app.getHostProperty("initValue");
    if (ValueUtil.isNull(initValue.targetGrid)) return;
    
    moTargetGrid = initValue.targetGrid;
    
    // 타겟 그리드 구성을 기반으로 엑셀업로드용 그리드를 그린다.
    setGridExlInit(initValue);
    
    msUploadType = initValue["uploadType"];
    
    if (msUploadType == "select") {
        //app.lookup("cmbDownOption").visible = true;
    }
}

/*
 * "내려받기" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick( /* cpr.events.CMouseEvent */ e) {
    doCloseOk();
}

/*
 * "화면닫기" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick( /* cpr.events.CMouseEvent */ e) {
    app.close();
}

/*
 * "삭제" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick( /* cpr.events.CMouseEvent */ e) {
    util.Grid.deleteRow(app, "grdExl");
    util.Control.redraw(app, "optRowCount");
}

/*
 * "파일열기" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnOpenClick(e) {
    var btnOpen = e.control;
    var grd = app.lookup("grdExl");
    if (grd.rowCount > 0) {
        util.Msg.confirm(app, "하단 업로드 목록에 자료가 존재합니다. 다시 엑셀 파일을 업로드 하시겠습니까?", null, function() {
            app.lookup("fileinput1").openFileChooser();
        });
    } else {
        app.lookup("fileinput1").openFileChooser();
    }
}

/*
 * 파일 인풋에서 value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onFileinput1ValueChange(e) {
    var fileinput1 = e.control;
    // 선택된 파일을 반환합니다.
    var fileObj = fileinput1.file;
    if (fileObj == null) {
        util.Msg.alert(app, "선택된 파일이 없습니다.");
        return;
    }
    
    var submit = app.lookup("subUpload");
    // 전송 시 추가로 전달되는 파라미터에 파일을 추가합니다.
    submit.addFileParameter("F_EXCEL", fileObj);
    util.Submit.send(app, submit.id, function(pbSuccess) {
        if (pbSuccess) {
        	
            //console.log(submit.xhr.responseText);
            
            var dsExcel = app.lookup("dsExcel");
            //console.log("dsExcel1", dsExcel.getRowDataRanged());
            //console.log("dsExcel.getRowCount() = " + dsExcel.getRowCount());
            for(var i = 0; i < dsExcel.getRowCount(); i++){
                var sName = dsExcel.getValue(i, "cell2");
                //console.log("sName = " + sName);
                if(ValueUtil.isNull(sName)){
                    //console.log("delete row = " + i);
                    dsExcel.deleteRow(i);
                    i = i - 1; // row가 삭제되면 i를 줄여 줘야 함
                }
            }
            //console.log("dsExcel2", dsExcel.getRowDataRanged());
            
            var dsHeaderColumns = app.lookup("dsHeaderColumns");
            //console.log("dsHeaderColumns", dsHeaderColumns.getRowDataRanged());
 
 			//setGridExlInit({});
 			           
            util.Control.redraw(app, "optRowCount");
            app.lookup("grdExl").checkAllRow();
        }
    });
}