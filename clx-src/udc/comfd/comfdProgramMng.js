/************************************************
 * comfdProgramMng.js
 * Created at 2022. 2. 15. 오후 12:59:05.
 *
 * @author You Minsang
 ************************************************/

var mbFinishSetUp = false; // setUp 여부
var maDsColumns = []; // 데이터 컬럼 배열 여부

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/**
 * 피벗 그리드를 그리기 위해 설정하는 함수.
 */
exports.setup = function() {
    
    var voDs = app.getAppProperty("dataSet");
    var voConfig = setConfig(voDs);
    
    createPivotDataSet(voDs, voConfig);
   
}

/**
 * 현재 피벗 그리드의 로우수를 반환합니다.
 */
exports.getRowCount = function() {
    return app.lookup("ds").getRowCount();
}

/**
 * 전달받은 파라미터 값으로 선택된 로우의 시간을 일괄 적용합니다.
 * @param {Number} pnVal 일괄 변경할 데이터
 */
exports.setSelectRowBatchData = function(pnVal) {
    
    var vcGrd = app.lookup("grdPivot");
    var voDs = vcGrd.dataSet;
    var vnSeltRowIdx = vcGrd.getSelectedRowIndex();
    
    if (vnSeltRowIdx == -1) return false;
    
    var vsFromToColNm = app.getAppProperty("fromToColNames");
    var vaFromToColNm = vsFromToColNm.split(",");
    
    var voSeltRowData = vcGrd.getSelectedRow().getRowData();
    var vnFromDate = Number(voSeltRowData[vaFromToColNm[0]]);
    var vnToDate = Number(voSeltRowData[vaFromToColNm[1]]);
    
    var vaBatchColNm = [];
    
    maDsColumns.forEach(function(each) {
        // dataType이 number이면 value 컬럼
        if (each["dataType"] == "number") {
            var vnColDate = Number(each["name"].substring(3));
            
            if (vnFromDate <= vnColDate && vnColDate <= vnToDate) {
                vaBatchColNm.push(each["name"]);
            }
        }
    });
    
    vaBatchColNm.forEach(function(colNm) {
        voDs.setValue(vnSeltRowIdx, colNm, pnVal);
    });
}

/**
 * 출석부 피벗의 포맷을 셋팅합니다.
 * @param {cpr.data.DataSet} poDataset 데이터 셋 컨트롤 

 * @return {cols:{column:string}[], rows:{column:string, label:string}[], values:{column:string, label:string, aggregator:(sum|avg|min|max|count)}[], fromToCols:[]}
 */
function setConfig(poDataset) {
    
    var voDsList = poDataset;
    
    var vsRowNm = app.getAppProperty("colNames");
    var vsColNm = app.getAppProperty("dateColName");
    var vsValNm = app.getAppProperty("valueColName");
    var vsViewColNm = app.getAppProperty("viewColNames");
    var vsViewColWidth = app.getAppProperty("viewColWidths");
    var vsFromToColNm = app.getAppProperty("fromToColNames");
    var vsViewGrpColNm = app.getAppProperty("viewGrpColNames");
    var vsViewGrpFromToColNm = app.getAppProperty("viewGrpFromToColNames");
    
    var vaColNm = [];
    var vaRowNm = [];
    var vaValNm = [];
    var vaViewColNm = [];
    var vaViewColWidth = [];
    var vaFromToColNm = [];
    var vaFromToColNm = [];
    var vaFromToColNm = [];
    var vaViewGrpColNm = [];
    var vaViewGrpFromToColNm = [];
    
    if (!ValueUtil.isNull(vsColNm)) {
        vaColNm = vsColNm.split(",");
    }
    
    if (!ValueUtil.isNull(vsRowNm)) {
        vaRowNm = vsRowNm.split(",");
    }
    
    if (!ValueUtil.isNull(vsValNm)) {
        vaValNm = vsValNm.split(",");
    }
    
    if (!ValueUtil.isNull(vsViewColNm)) {
        vaViewColNm = vsViewColNm.split(",");
    }
    
    if (!ValueUtil.isNull(vsViewColWidth)) {
        vaViewColWidth = vsViewColWidth.split(",");
    }
    
    if (!ValueUtil.isNull(vsFromToColNm)) {
        vaFromToColNm = vsFromToColNm.split(",");
    }
    
    if (!ValueUtil.isNull(vsViewGrpColNm)) {
        vaViewGrpColNm = vsViewGrpColNm.split(",");
    }
    
    if (!ValueUtil.isNull(vsViewGrpFromToColNm)) {
        vaViewGrpFromToColNm = vsViewGrpFromToColNm.split(",");
    }
    
    /* 피벗 데이터 포맷 선언 */
    var voCnfg = {
        cols: [],
        rows: [],
        values: [],
        fromToCols: []
    }
    
    // 그룹행 컬럼 존재시 적용
    var vsGrpColNm = app.getAppProperty("groupColName");
    
    if (!ValueUtil.isNull(vsGrpColNm)) {
        voCnfg.rows.push({
            column: vsGrpColNm,
            label: vsGrpColNm,
            columnType: "rowGroup",
            useGroupKey: true
        });
    }
    
    vaViewGrpFromToColNm.forEach(function(gEach, gIdx) {
        voCnfg.rows.push({
            column: gEach,
            label: gEach,
            columnType: "rowGroup",
            useGroupKey: false
        });
    });
    
    /* 피벗 설정 구조체 생성 */
    vaRowNm.forEach(function(each, index) {
        var vsLabel = each;
        var vnWidth = "100px";
        var vsCtrl = "output";
        var vbOnlyViewGrp = false;
        var vsViewGrpCol = "";
        
        vaViewColNm.forEach(function(vEach, vIdx) {
            if (index == vIdx) {
                vsLabel = vEach;
            }
        });
        
        vaViewGrpColNm.forEach(function(gEach, gIdx) {
            if (each == gEach) {
                vbOnlyViewGrp = true;
            }
        });
        
        vaFromToColNm.forEach(function(fEach, fIdx) {
            if (each == fEach) {
                vsCtrl = "dateInput";
                
                if (vaViewGrpFromToColNm.length > 0 && vaViewGrpFromToColNm[fIdx]) {
                    vsViewGrpCol = vaViewGrpFromToColNm[fIdx];
                }
            }
        });
        
        if (vaViewColWidth.length > 0 && vaViewColWidth[index]) {
            vnWidth = vaViewColWidth[index] + "px";
        }
        
        voCnfg.rows.push({
            column: each,
            label: vsLabel,
            suppressible: false,
            suppressRef: (index - 1),
            columnCtrl: vsCtrl,
            columnWidth: vnWidth,
            columnType: "headerRow",
            onlyViewGroup: vbOnlyViewGrp,
            viewGroupCol: vsViewGrpCol
        });
    });
    
    vaColNm.forEach(function(each, index) {
        voCnfg.cols.push({
            column: each,
            label: each,
            subHeader: app.getAppProperty("viewColDay")
        });
    });
    
    vaValNm.forEach(function(each, index) {
        voCnfg.values.push({
            column: each,
            label: each
        });
    });
    
    vaFromToColNm.forEach(function(each) {
        voCnfg.fromToCols.push(each);
    });
    
    return voCnfg;
}

/**
 * 피벗 데이터셋을 생성한다.
 * @param {cpr.data.DataSet} dataset
 * @param {Array} paColNm 컬럼으로 사용될 컬럼명 배열
 * @param {Array} paRowNm 로우로 사용될 컬럼명 배열
 * @param {Array} paValNm 데이터로 사용될 컬럼명 배열
 */
function createPivotDataSet( /* cpr.data.DataSet */ dataset, config) {
    
    var voConfig = config;
    
    var voDs = app.lookup("ds");
    voDs.clear(true);
    
    var vcGrdList = app.lookup("grdPivot");
    
    /**
     * {
     *   key:{
     *    [newColumnName1]: value(config.rows[0].column),
     *    [newColumnName1]: value(config.rows[1].column),
     *    ...
     *   },
     *   data : { [value(config.cols[0].column)]: { [value(config.cols[1].column)]..: { [config.values[0].label]: 0+,  [config.values[1].label]: 0+ } } }
     * }[]
     */
    var dataRows = []; // PivotGrid에 적용할 DataSet의 Data를 가진 Row의 중간형태
    var objMap = new cpr.utils.ObjectMap(); // Entry{keyobj:{[key:string]:string}, valueObj:{[depthValue]:{[depthValue]:{[leaf1Label]:number, [leaf2Label]:number, ...}}}}   
    
    /**
     * DataSet Column 의  dataRows에서의 값 경로
     * {Path:string[]}[]
     */
    var dataCols = [];
    /**
     * DataSet Column 정보
     * {name:string, dataType:string|number|decimal, aggregator?:(sum|avg|min|max|count)}[]
     */
    var dsColumns = [];
    
    //합계 행 표현식
    var colSumExpr = "";
    
    var rowColLeng = voConfig.rows.length; // 행으로 처리될 컬럼의 개수
    for (var idx = 0; idx < rowColLeng; idx++) {
        var rowCol = voConfig.rows[idx]; // {column:string, label:string}       
        var columnName = rowCol.column;
        /**
         * @type cpr.data.header.Header
         */
        var voRowColHeader = dataset.getColumn(rowCol.column).getHeader();
        var vsDataType = voRowColHeader.getDataType();
        var vsInfo = rowCol.columnType;
        
        dataCols[dataCols.length] = [columnName];
        dsColumns[dsColumns.length] = {
            name: columnName,
            dataType: vsDataType,
            info: vsInfo
        };
    }
    
    var colLeng = voConfig.cols.length; // 컬럼 필드의 개수
    var valLeng = voConfig.values.length; // 값 필드의 개수    
    
    var rowCount = dataset.getRowCount();
    // 소스 DataSet의 값 집계
    for (var idx = 0; idx < rowCount; idx++) {
        /*
         * @type cpr.data.Row
         */
        var row = dataset.getRow(idx);
        
        var isNew = false;
        var keyObj = {};
        for (var rci = 0; rci < rowColLeng; rci++) {
            var rowCol = voConfig.rows[rci]; // {column:string, label:string}
            keyObj[rowCol.column] = row.getValue(rowCol.column);
        }
        
        var objMapEntry = objMap.findEntry(function(key, value, index) {
            for (var rci = 0; rci < rowColLeng; rci++) {
                var rowCol = voConfig.rows[rci];
                var colNm = rowCol.column;
                if (key[colNm] != keyObj[colNm]) {
                    return false;
                }
            }
            return true;
        });
        
        var valueObj = null;
        if (objMapEntry) {
            valueObj = objMapEntry.value;
            isNew = false;
        } else {
            valueObj = {};
            objMap.put(keyObj, valueObj);
            isNew = true;
        }
        
        var colPath = []; // 새로운 데이터셋의 데이터경로
        var parentValueWrap = valueObj;
        for (var ci = 0; ci < colLeng; ci++) {
            var colConf = voConfig.cols[ci]; // {column:string, label:string}
            
            /**@type String*/
            var colDefVal = row.getValue(colConf.column);
            var colSubHdrVal = row.getValue(colConf.subHeader);
            var vsSubColNm;
            
            if (colSubHdrVal.indexOf("월") != -1) {
                vsSubColNm = "MON"
            } else if (colSubHdrVal.indexOf("화") != -1) {
                vsSubColNm = "TUE"
            } else if (colSubHdrVal.indexOf("수") != -1) {
                vsSubColNm = "WED"
            } else if (colSubHdrVal.indexOf("목") != -1) {
                vsSubColNm = "THU"
            } else if (colSubHdrVal.indexOf("금") != -1) {
                vsSubColNm = "FRI"
            } else if (colSubHdrVal.indexOf("토") != -1) {
                vsSubColNm = "SAT"
            } else {
                vsSubColNm = "SUN"
            }
            
            var colValue = {
                "colNm": vsSubColNm + colDefVal,
                "viewColNm": colSubHdrVal
            }
            
            colPath[colPath.length] = colValue;
            
            var valueCol = parentValueWrap[colValue.colNm];
            if (valueCol == null) {
                valueCol = {};
                parentValueWrap[colValue.colNm] = valueCol;
            }
            parentValueWrap = valueCol;
        }
        
        // 데이터 생성
        for (var vi = 0; vi < valLeng; vi++) {
            var valConf = voConfig.values[vi]; // {column:string, label:string, aggregator:(sum|avg|min|max|count)}
            var value = row.getValue(valConf.column);
            var valLabel = valConf.label;
            
            parentValueWrap[valLabel] = value;
            
            var colContains = false;
            
            outer: for (var pi = rowColLeng; pi < dataCols.length; pi++) {
                var dsColPath = dataCols[pi];
                
                for (var pci = 0; pci < colPath.length; pci++) {
                    if (colPath[pci].colNm != dsColPath[pci].colNm) {
                        continue outer;
                    }
                }
                colContains = true;
                break outer;
            }
            if (colContains == false) { // 기존 컬럼이 없을 경우 컬럼 추가
                
                // 합계행 표현식 생성
                if (colSumExpr == "") {
                    colSumExpr += colPath[0].colNm;
                } else {
                    colSumExpr += "+" + colPath[0].colNm;
                }
                
                dataCols[dataCols.length] = colPath;
                dsColumns[dsColumns.length] = {
                    name: colPath[0].colNm,
                    dataType: cpr.data.tabledata.DataType.NUMBER,
                    info: "headerValue"
                };
            }
        }
        
        if (isNew) { // 새로운 행일 경우 행 추가          
            dataRows[dataRows.length] = {
                key: keyObj,
                data: valueObj
            };
        }
    }
   
    // 합계 행 추가
    dataCols[dataCols.length] = ["colSum"];
    dsColumns[dsColumns.length] = {
        name: "colSum",
        dataType: "expression",
        displayOnly: true,
        expression: colSumExpr,
        info: "headerSum"
    };
    
    dataRows.forEach(function(each) {
        each.key["colSum"] = 0;
    });
    
    // dataSet 초기화
    voDs.parseData({
        "columns": dsColumns
    });
    
    // DataSet row 생성
    for (var idx = 0; idx < dataRows.length; idx++) {
        var dataRow = dataRows[idx];
        
        var row = voDs.pushRow();
        for (var ci = 0; ci < dataCols.length; ci++) {
            var dataCol = dataCols[ci]; // path:string[]
            
            var columnName;
            var columnValue = null;
            
            if (typeof dataCol[0] === "string") {
                columnName = dataCol[0];
                columnValue = dataRow.key[columnName];
            } else {
                columnName = dataCol[0].colNm;
                
                var valColumn = voConfig.values[0].column;
                columnValue = dataRow.data[dataCol[0].colNm][valColumn];
            }
            
            row.setValue(columnName, columnValue);
        }
        row.setState(cpr.data.tabledata.RowState.UNCHANGED);
    }
        
    /**
     * @type cpr.controls.gridpart.GridConfig
     */
    var gridInfo = createGridConfig(voConfig, dataCols, dsColumns);
    
    var vsAutoFit = "";
    gridInfo.columns.forEach(function(each, idx) {
        if (idx > 1) {
            if (vsAutoFit == "") {
                vsAutoFit += idx;
            } else {
                vsAutoFit += "," + idx;
            }
        }
    });
    
    maDsColumns = dsColumns;
    
    // dataSet 설정
    gridInfo.dataSet = voDs;
    gridInfo.leftSplit = app.getAppProperty("leftSplitColIdx") + 1;
    gridInfo.autoFit = vsAutoFit;
    
    // pivot grid 초기화
    vcGrdList.init(gridInfo);
    
    // setUp 완료 여부
    mbFinishSetUp = true;
    
    // pivot grid redraw
    vcGrdList.redraw();
    
}

/**
 * GridConfig 객체를 생성하여 리턴한다.
 * @param {cols:{column:string}[], rows:{column:string, label:string}[], values:{column:string, label:string}[], fromToCols:[]} config
 * @param [path:string][] dataCols 각 컬럼의 값 경로
 * @param {name:string, dataType:string|number|decimal}[] dsColumns
 * @return cpr.controls.gridpart.GridConfig
 */
function createGridConfig(config, dataCols, dsColumns) {
    var rowColLeng = config.rows.length; // 행으로 처리될 컬럼의 개수
    
    /**
     * Grid의 header cell 정보
     * {label:string,
     *  target:"columnName",
     *  control?:string, // Control Type    
     */
    var headerCells = [];
    var rowGroupCells = [];
    var hRowCnt = 0;
    var vsTimeStep = Number(app.getAppProperty("timeStep"));
    var vsTimeFormat;
    
    if(vsTimeStep == 1){
        vsTimeFormat = "s#,##0";
    } else {
        vsTimeFormat = "s#,##0.9";
    }
    
    for (var idx = 0; idx < dataCols.length; idx++) {
        var dataCol = dataCols[idx]; // Path:string[]
        var dataColumn = dsColumns[idx]; // {name:string, dataType:string|number|decimal}
        
        if (hRowCnt < dataCol.length) {
            hRowCnt = dataCol.length;
        }
        
        if (rowColLeng > idx && dataCol.length == 1) {
            
            var voRow = config.rows[idx];
            
            if (voRow["columnType"] == "rowGroup") {
                
                if (voRow["useGroupKey"]) {
                    var rowGroupCell = {
                        column: dataColumn.name
                    };
                    if (voRow.hasOwnProperty("columnType")) {
                        rowGroupCell.columnType = voRow["columnType"];
                    }
                    if (voRow.hasOwnProperty("useGroupKey")) {
                        rowGroupCell.useGroupKey = voRow["useGroupKey"];
                    }
                    rowGroupCells[rowGroupCells.length] = rowGroupCell;
                }
                
                continue;
            } else {
                
                var headerCell = {
                    label: voRow.label,
                    target: dataColumn.name
                };
                
                if (voRow.hasOwnProperty("suppressible")) {
                    headerCell.suppressible = voRow["suppressible"];
                }
                if (voRow.hasOwnProperty("suppressRef")) {
                    headerCell.suppressRef = voRow["suppressRef"];
                }
                if (voRow.hasOwnProperty("columnWidth")) {
                    headerCell.columnWidth = voRow["columnWidth"];
                }
                if (voRow.hasOwnProperty("columnCtrl")) {
                    headerCell.columnCtrl = voRow["columnCtrl"];
                }
                if (voRow.hasOwnProperty("onlyViewGroup")) {
                    headerCell.onlyViewGroup = voRow["onlyViewGroup"];
                }
                if (voRow.hasOwnProperty("viewGroupCol")) {
                    headerCell.viewGroupCol = voRow["viewGroupCol"];
                }
                if (voRow.hasOwnProperty("columnType")) {
                    headerCell.columnType = voRow["columnType"];
                }
                
                // 단일 구조
                headerCells[headerCells.length] = headerCell;
            }
            
        } else {
            // 계층형 구조
            var parentCellContainer = headerCells;
            var headerCell = null;
            for (var i = 0; i < dataCol.length; i++) {
                var label = dataCol[i];
                var match = false;
                var nextContainer = null;
                check: for (var j = 0; j < parentCellContainer.length; j++) {
                    headerCell = parentCellContainer[j];
                    if (headerCell && headerCell.label == label) {
                        match = true;
                        if (nextContainer == null) {
                            nextContainer = [];
                        }
                        break check;
                    }
                }
                if (match == false) {
                    nextContainer = [];
                    headerCell = {
                        label: label,
                        target: null
                    };
                    parentCellContainer[parentCellContainer.length] = headerCell;
                }
                parentCellContainer = nextContainer;
            }
            
            if (headerCell) {
                headerCell.target = dataColumn.name;
                headerCell.columnType = dataColumn["info"];
                
                if (headerCell.label == "colSum") {
                    headerCell.label = "합 계";
                }
                
            } else {
                console.log("GridCell is null!!!");
            }
        }
    }
    
    /**
     * @type cpr.controls.gridpart.GridConfig
     */
    var gridInfo = {};
    /**
     * Detail Cell에 매핑할 dataset의 columnName 및 셀의 속성 배열
     * {
     *  column:string,
     *  suppressible?:boolean,
     *  suppressRef?:number,
     *  control?:string // detail cell의 컨트롤 타입
     * }
     */
    var detailCells = [];
    
    // grid columns 설정
    gridInfo.columns = [];
    
    // 순번 컬럼 추가
    gridInfo.columns[0] = {
        width: "50px"
    };
    
    for (var i = 0; i < headerCells.length; i++) {
        var voColums = {
            width: "60px"
        }
        
        var voHeaderCell = headerCells[i];
        var vsHdrColType = voHeaderCell["columnType"];
        
        if (vsHdrColType == "headerRow") {
            voColums["width"] = voHeaderCell["columnWidth"];
        }
        
        gridInfo.columns[gridInfo.columns.length] = voColums;
        
    }
    
    // grid header 생성
    gridInfo.header = function() {
        var headerInfo = {
            rows: [],
            cells: []
        };
        
        // grid header의 행 설정
        for (var i = 0; i < hRowCnt; i++) {
            headerInfo.rows[headerInfo.rows.length] = {
                height: "30px"
            };
        }
        
        var startRowIdx = 0;
        var startColIdx = 1;
        var maxRowSpan = hRowCnt;
        
        var cellCreator = function(headerCell, idx) {
            var vsHdrColType = headerCell["columnType"];
            
            if (vsHdrColType == "headerValue") {
                
                var cellInfo = {
                    constraint: {},
                    configurator: function(cell) {
                        if (headerCell.target) {
                            cell.targetColumnName = headerCell.target;
                            cell.sortable = false;
                            cell.tooltip = headerCell.label["colNm"].substring(3);
                            cell.control = (function() {
                                var hspHeader = new cpr.controls.HTMLSnippet("hsptHeader" + idx);
                                /**@type String*/
                                var label = headerCell["label"];
                                var vsMainLabel = label["colNm"].substr(label["colNm"].length - 2, 2);
                                var vsSubLabel = label["viewColNm"];
                                
                                // 월요일 텍스트 색상 변경
                                if (vsSubLabel.indexOf("토") != -1 || vsSubLabel.indexOf("일") != -1) {
                                    hspHeader.value = "<a><span style = \"color : black\">" + vsMainLabel + "<\/span><span style = \"color : red\">(" + vsSubLabel + ")<\/span><a>";
                                } else {
                                    hspHeader.value = "<a><span style = \"color : black\">" + vsMainLabel + "<\/span><span style = \"color : black\">(" + vsSubLabel + ")<\/span><a>";
                                }
                                hspHeader.exportValue = vsMainLabel + "(" + vsSubLabel + ")";
                                hspHeader.style.css({
                                    "vertical-align": "middle",
                                    "text-align": "center"
                                });
                                
                                hspHeader.addEventListener("click", function(e) {
                                    
                                    var event = new cpr.events.CAppEvent("header-click");
                                    event.userData = {
                                        "headerDate": vsMainLabel,
                                        "headerDay": vsSubLabel
                                    }
                                    
                                    app.dispatchEvent(event);
                                });
                                
                                return hspHeader;
                            })();
                        }
                    }
                };
            } else {
                var cellInfo = {
                    constraint: {},
                    configurator: function(cell) {
                        if (headerCell.target) {
                            cell.targetColumnName = headerCell.target;
                            cell.sortable = false;
                        }
                        cell.text = headerCell.label;
                    }
                };
            }
            
            cellInfo.constraint.rowIndex = startRowIdx;
            cellInfo.constraint.colIndex = startColIdx;
            cellInfo.constraint.rowSpan = 1;
            cellInfo.constraint.colSpan = 1;
            
            if (headerCell.target) {
                var detailCell = {
                    column: headerCell.target
                };
                
                if (headerCell.hasOwnProperty("suppressible")) {
                    detailCell.suppressible = headerCell["suppressible"];
                }
                if (headerCell.hasOwnProperty("suppressRef")) {
                    detailCell.suppressRef = headerCell["suppressRef"];
                }
                if (headerCell.hasOwnProperty("columnCtrl")) {
                    detailCell.columnCtrl = headerCell["columnCtrl"];
                }
                if (headerCell.hasOwnProperty("onlyViewGroup")) {
                    detailCell.onlyViewGroup = headerCell["onlyViewGroup"];
                }
                if (headerCell.hasOwnProperty("viewGroupCol")) {
                    detailCell.viewGroupCol = headerCell["viewGroupCol"];
                }
                
                if (!ValueUtil.isNull(vsHdrColType)) {
                    detailCell.columnType = vsHdrColType;
                }
                
                detailCells[cellInfo.constraint.colIndex] = detailCell;
                rowGroupCells[rowGroupCells.length] = detailCell;
            }
            
            headerInfo.cells[headerInfo.cells.length] = cellInfo;
            
            // 다음셀 연산을 위해 인덱스 값 초기화
            startRowIdx = cellInfo.constraint.rowIndex;
            startColIdx = cellInfo.constraint.colIndex + cellInfo.constraint.colSpan;
        }
        
        // 인덱스 헤더 컬럼 추가        
        headerInfo.cells[0] = {
            "constraint": {
                "rowIndex": 0,
                "colIndex": 0,
                "rowSpan": 1,
                "colSpan": 1
            },
            "configurator": function(cell) {
                cell.filterable = false;
                cell.sortable = false;
                cell.text = "순번";
            }
        }
        
        // 각 헤더 컬럼 추가       
        headerCells.forEach(cellCreator);
        
        return headerInfo;
    }();
    
    // grid detail 생성
    gridInfo.detail = function() {
        var detailInfo = {
            rows: [{
                height: "30px"
            }], // detail은 한 행
            cells: []
        };
        
        // 인덱스 디테일 컬럼 추가        
        detailInfo.cells[0] = {
            "constraint": {
                "rowIndex": 0,
                "colIndex": 0
            },
            "configurator": function(cell) {}
            
        }
        
        detailCells.forEach(function(detailCell, idx) {
            var cellInfo = {
                constraint: {
                    rowIndex: 0,
                    colIndex: idx
                },
                configurator: function(cell) {
                    
                    if (detailCell.columnType == "headerValue") {
                        cell.columnName = detailCell.column;
                        // 시작일 종료일 판단을 위한 현재일자 fieldLable에 삽입                       
                        cell.control = (function() {
                            var nbrValue = new cpr.controls.NumberEditor();
                            nbrValue.fieldLabel = detailCell["column"].substring(3)
                            nbrValue.min = 0.0;
                            nbrValue.max = 24.0;
                            nbrValue.step = vsTimeStep;
                            nbrValue.format = vsTimeFormat;
                            
                            if (config.fromToCols.length > 0) {
                                nbrValue.bind("enabled").toExpression("parseInt(" + config.fromToCols[0] + ") <= parseInt(fieldLabel) ? (parseInt(" + config.fromToCols[1] + ") >= parseInt(fieldLabel) ? true : false) : false");
                            }
                            nbrValue.style.css({
                                "text-align": "center"
                            });
                            nbrValue.bind("value").toDataColumn(detailCell.column);
                            return nbrValue;
                        })();
                    } else if (detailCell.columnType == "headerRow") {
                        if (!detailCell.onlyViewGroup) {
                            cell.columnName = detailCell.column;
                        }
                        
                        if (detailCell.hasOwnProperty("columnCtrl")) {
                            if (detailCell["columnCtrl"] == "dateInput") {
                                
                                cell.control = (function() {
                                    var optDateCol = new cpr.controls.Output();
                                    optDateCol.dataType = "date";
                                    optDateCol.dateValueFormat = "YYYYMMDD";
                                    optDateCol.format = "YYYY-MM-DD";
                                    optDateCol.bind("value").toDataColumn(detailCell.column);
                                    optDateCol.style.css({
                                        "text-align": "center"
                                    });
                                    return optDateCol;
                                })();
                                
                            };
                        }
                        
                        if (detailCell.suppressible) {
                            cell.suppressible = true;
                        }
                        if (detailCell.hasOwnProperty("suppressRef")) {
                            cell.suppressRef = detailCell["suppressRef"];
                        }
                    } else {
                        cell.columnName = detailCell.column;
                    }
                    
                }
            };
            detailInfo.cells[detailInfo.cells.length] = cellInfo;
        });
        
        return detailInfo;
    }();
    
    // grid group 생성
    gridInfo.rowGroup = function() {
        
        var rowGroupInfo = [];
        
        var voRowGroupInfo = {
            groupCondition: null,
            gheader: {
                rows: [{
                    "height": "30px"
                }],
                cells: []
            }
        }
        
        // 인덱스 컬럼 추가
        voRowGroupInfo.gheader.cells[0] = {
            constraint: {
                rowIndex: 0,
                colIndex: 0
            },
            configurator: function(cell) {
                cell.expr = "getLocalIndex()";
            }
        };
        
        var vsRowGrpCol;
        var vnViewRowGrpIdx;
        
        rowGroupCells.forEach(function(rowGroupCell, idx) {           
            if (rowGroupCell.columnType == "rowGroup") {
                vsRowGrpCol = rowGroupCell.column;
                vnViewRowGrpIdx = idx + 1; // + 순번컬럼 index 
                
                voRowGroupInfo["groupCondition"] = vsRowGrpCol;
            }
            
            var cellInfo = {
                constraint: {
                    rowIndex: 0,
                    colIndex: idx
                },
                configurator: function(cell) {
                    if (vnViewRowGrpIdx == idx) {
                        cell.expr = vsRowGrpCol;
                    } else if (!ValueUtil.isNull(rowGroupCell["viewGroupCol"])) {
                        cell.expr = rowGroupCell["viewGroupCol"];
                        if (rowGroupCell["columnCtrl"] == "dateInput") {
                            cell.control = (function() {
                                var optHeader = new cpr.controls.Output();
                                optHeader.dataType = "date";
                                optHeader.dateValueFormat = "YYYYMMDD";
                                optHeader.format = "YYYY-MM-DD";
                                optHeader.style.css({
                                    "text-align": "center"
                                });
                                return optHeader;
                            })();
                        } else {
                            
                        }
                        
                    } else if (rowGroupCell["onlyViewGroup"]) {
                        cell.expr = rowGroupCell.column;
                    } else if (rowGroupCell["columnType"] == "headerValue") {
                        cell.expr = "getSum('" + rowGroupCell.column + "')";
                    } else if (rowGroupCell["columnType"] == "headerSum") {
                        cell.expr = "getSum('" + rowGroupCell.column + "')";
                    } else {
                        cell.expr = "";
                    }
                }
            };
            voRowGroupInfo.gheader.cells[voRowGroupInfo.gheader.cells.length] = cellInfo;
        });
        
        rowGroupInfo.push(voRowGroupInfo);
        
        return rowGroupInfo;
    }();
    
    return gridInfo;
    
}

/*
 * 데이터셋에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue, updateRow
 */
function onDsUpdate( /* cpr.events.CDataEvent */ e) {
    /** 
     * @type cpr.data.DataSet
     */
    var ds = e.control;
    
    // setUp 완료 후 동작
    if (!mbFinishSetUp) return false;
    
    /**@type cpr.data.DataSet*/
    var voHostDs = app.getAppProperty("dataSet");
    var vsRowNm = app.getAppProperty("colNames");
    var vsColNm = app.getAppProperty("dateColName");
    var vsValNm = app.getAppProperty("valueColName");
    
    var paRowNm = [];
    if (!ValueUtil.isNull(vsRowNm)) {
        paRowNm = vsRowNm.split(",");
    }
    
    var vsKeyColNm = paRowNm[0];
    var vcGrdPivot = app.lookup("grdPivot");
    
    // 현재 변경된 로우 정보
    var udcKeyVal = e.row.getRowData()[vsKeyColNm];
    var udcDataColNm = e.columnName.substring(3);
    var currentVal = e.currentValue;
    var hostDsRow = voHostDs.findFirstRow(vsKeyColNm + "== '" + udcKeyVal + "' &&" + vsColNm + "== '" + udcDataColNm + "'");
    
    if (hostDsRow) {
        
        var hostDsRowIdx = hostDsRow.getIndex();
        
        // 부모에서 전달받은 데이터 셋 데이터 변경
        voHostDs.setValue(hostDsRowIdx, vsValNm, e.currentValue);
    }
    
}