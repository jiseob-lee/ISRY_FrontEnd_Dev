/************************************************
 * aimnsAttendance.js
 * Created at 2022. 4. 07. 오후 12:59:05.
 *
 * @author You Minsang
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

// 출결지조외 컬럼값
var moCode = [{
        code: "01",
        label: "출석"
    },
    {
        code: "02",
        label: "결석"
    },
    {
        code: "03",
        label: "지각"
    },
    {
        code: "04",
        label: "조퇴"
    },
    {
        code: "05",
        label: "외출"
    },
    {
        code: "06",
        label: "휴가"
    },
    {
        code: "07",
        label: "지조"
    },
    {
        code: "08",
        label: "지외"
    },
    {
        code: "09",
        label: "외조"
    },
    {
        code: "10",
        label: "방학"
    }
];
var msNameColNm;
//=================================================================================
// [Function]
//================================================================================= 
/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/**
 * 출석부를 그리기 위해 설정하는 함수.
 */
exports.setup = function() {
    var voDs = app.getAppProperty("dataSet");
    var vaColName = app.getAppProperty("colName");
    var vaColDate = app.getAppProperty("colDate");
    var vaColValue = app.getAppProperty("colValue");
    var vaColStatis = app.getAppProperty("colStatis");
    var vaColReason = app.getAppProperty("colReason");
    var vaColKeys = app.getAppProperty("colKeys");
    
    var voConfig = setConfig(voDs, vaColDate, vaColName, vaColValue, vaColStatis, vaColReason, vaColKeys);
    
    createPivotDataSet(voDs, voConfig);
}

/**
 * 현재 피벗 그리드의 로우수를 반환합니다.
 */
exports.getRowCount = function() {
    return app.lookup("ds").getRowCount();
}
/**
 * 출석부 피벗의 포맷을 셋팅합니다.
 * @param {cpr.data.DataSet} poDataset 데이터 셋 컨트롤 
 * @param {String} psColNm 컬럼으로 사용될 컬럼명 배열
 * @param {String} psRowNm 로우로 사용될 컬럼명 배열
 * @param {String} psValNm 데이터로 사용될 컬럼명 배열
 * @param {String} psStatisNm 통계 컬럼명 배열
 * @param {String} psColReason 사유로 사용될 컬럼명
 * @return {cols:{column:string}[], rows:{column:string, label:string}[], values:{column:string, label:string, aggregator:(sum|avg|min|max|count)}[]}
 */
function setConfig(poDataset, psColNm, psRowNm, psValNm, psStatisNm, psColReason, psKeys) {
    
    var voDsList = poDataset;
    
    var paColNm = psColNm.split(",");
    var paRowNm = psRowNm.split(",");
    var paValNm = psValNm.split(",");
    var paStatisNm = psStatisNm.split(",");
    var paKeys = psKeys.split(",");
    
    /* 피벗 데이터 포맷 선언 */
    var voCnfg = {
        cols: [],
        rows: [],
        values: [],
        statis: [],
        keys: []
    }
    
    /* 피벗 설정 구조체 생성 */
    paColNm.forEach(function(each) {
        voCnfg.cols.push({
            column: each,
            label: each,
            subHeader: app.getAppProperty("viewColDay")
        });
    });
    
    paRowNm.forEach(function(each, index) {
        voCnfg.rows.push({
            column: each,
            label: "이름",
            suppressible: false,
            suppressRef: (index - 1)
        });
    });
    
    paStatisNm.forEach(function(each, index) {
        
        voCnfg.statis.push({
            column: each,
            label: (index + 1).toString(),
            suppressible: false,
            suppressRef: (index - 1),
            rowType: "statis"
        });
    });
    
    paKeys.forEach(function(each, index) {
        voCnfg.keys.push({
            column: each,
            label: each,
            suppressible: false,
            suppressRef: (index - 1),
            rowType: "keys"
        });
    });
    
    paValNm.forEach(function(each, index) {
        voCnfg.values.push({
            column: each,
            label: each
        });
    });
    
    if (!ValueUtil.isNull(psColReason)) {
        voCnfg.values.push({
            column: psColReason,
            label: psColReason
        });
    }
    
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
    
    //    console.log("voConfig : ", voConfig);
    // 통계, 키 컬럼을 우선 로우컬럼으로 적용
    voConfig.statis.forEach(function(each) {
        voConfig.rows.push(each);
    });
    voConfig.keys.forEach(function(each) {
        voConfig.rows.push(each);
    })
    
    var voNewDs = app.lookup("ds");
    var vcGrdList = app.lookup("grdList");
    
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
    
    var rowColLeng = voConfig.rows.length; // 행으로 처리될 컬럼의 개수
    for (var idx = 0; idx < rowColLeng; idx++) {
        var rowCol = voConfig.rows[idx]; // {column:string, label:string}       
        var columnName = "column" + (idx + 1);
        /**
         * @type cpr.data.header.Header
         */
        var rowColHeader = dataset.getColumn(rowCol.column).getHeader();
        var dataType = rowColHeader.getDataType();
        
        if (dataType == "expression") {
            dataType = "string";
        }
        
        // 통계 컬럼일 경우
        if (rowCol.rowType == "statis") {
            var vsViewStatisTotal = app.getAppProperty("viewStatisTotal");
            var vsTotalTitle = "총계";
            
            if (!ValueUtil.isNull(vsViewStatisTotal)) {
                vsTotalTitle = "총계(" + vsViewStatisTotal + ")";
            }
            
            dataCols[dataCols.length] = [vsTotalTitle, rowCol.label];
        } else {
            dataCols[dataCols.length] = [columnName];
        }
        
        dsColumns[dsColumns.length] = {
            name: columnName,
            dataType: dataType
        };
        
        if (rowCol.label == "이름") {
            msNameColNm = columnName;
        }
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
            keyObj["column" + (rci + 1)] = row.getValue(rowCol.column);
        }
        
        var objMapEntry = objMap.findEntry(function(key, value, index) {
            for (var rci = 0; rci < rowColLeng; rci++) {
                var colNm = "column" + (rci + 1);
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
            
            var colValue = colDefVal + "," + colSubHdrVal;
            
            colPath[colPath.length] = colValue;
            
            var valueCol = parentValueWrap[colValue];
            if (valueCol == null) {
                valueCol = {};
                parentValueWrap[colValue] = valueCol;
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
                    if (colPath[pci] != dsColPath[pci]) {
                        continue outer;
                    }
                }
                colContains = true;
                break outer;
            }
            if (colContains == false) { // 기존 컬럼이 없을 경우 컬럼 추가                 
                dataCols[dataCols.length] = colPath;
                dsColumns[dsColumns.length] = {
                    name: "column" + dataCols.length,
                    dataType: cpr.data.tabledata.DataType.STRING
                };
            }
        }
        
        if (isNew) { // 새로운 통계 행일 경우 행 추가
            dataRows[dataRows.length] = {
                key: keyObj,
                data: valueObj
            };
        }
    }
    
    //    console.log("dsColumns : ", dsColumns);
    //    console.log("dataRows : ", dataRows);
    
    // dataSet 초기화
    voNewDs.parseData({
        "columns": dsColumns
    });
    
    // DataSet row 생성
    for (var idx = 0; idx < dataRows.length; idx++) {
        var dataRow = dataRows[idx];
        
        var row = voNewDs.pushRow();
        for (var ci = 0; ci < dataCols.length; ci++) {
            var dataCol = dataCols[ci]; // path:string[]
            
            var columnName = "column" + (ci + 1);
            var columnValue = null;
            
            if (ci < rowColLeng) {
                columnValue = dataRow.key[columnName];
            } else {
                
                // 출석 데이터
                var valColNm = voConfig.values[0].column;
                var colVal = dataRow.data[dataCol[0]][valColNm];
                
                if (colVal == moCode[0]["code"]) {
                    columnValue = moCode[0]["label"];
                } else if (colVal == moCode[1]["code"]) {
                    columnValue = moCode[1]["label"];
                } else if (colVal == moCode[2]["code"]) {
                    columnValue = moCode[2]["label"];
                } else if (colVal == moCode[3]["code"]) {
                    columnValue = moCode[3]["label"];
                } else if (colVal == moCode[4]["code"]) {
                    columnValue = moCode[4]["label"];
                } else if (colVal == moCode[5]["code"]) {
                    columnValue = moCode[5]["label"];
                } else if (colVal == moCode[6]["code"]) {
                    columnValue = moCode[6]["label"];
                } else if (colVal == moCode[7]["code"]) {
                    columnValue = moCode[7]["label"];
                } else if (colVal == moCode[8]["code"]) {
                    columnValue = moCode[8]["label"];
                } else if (colVal == moCode[9]["code"]) {
                    columnValue = moCode[9]["label"];
                } else {
                    columnValue = "";
                }
                
                // 사유 컬럼이 있을경우
                if (voConfig.values.length > 1) {
                    /**@type cpr.data.DataSet*/
                    var voDsReason = app.getAppProperty("reasonDataSet");
                    var resColumn = voConfig.values[1].column;
                    var resColVal = dataRow.data[dataCol[0]][resColumn];
                    
                    var voRow = voDsReason.findFirstRow("CMMNS_CD_VALUE =='" + resColVal + "'");
                    
                    if (voRow) {
                        var resColNm = voRow.getValue("CMMNS_CD_VALUE_NM");
                        columnValue += resColNm;
                    }
                }
            }
            row.setValue(columnName, columnValue);
        }
        row.setState(cpr.data.tabledata.RowState.UNCHANGED);
    }
    
    /**
     * @type cpr.controls.gridpart.GridConfig
     */
    var gridInfo = createGridConfig(voConfig, dataCols, dsColumns, voNewDs);
    var vaAutoFit = [];
    
    //    console.log("dataSet : ", voNewDs.getRowDataRanged());
    
    // dataSet 설정
    gridInfo.dataSet = voNewDs;
    
    if (!ValueUtil.isNull(app.getAppProperty("leftSpilt"))) {
        gridInfo.leftSplit = app.getAppProperty("leftSpilt");
    }
    
    if (!ValueUtil.isNull(app.getAppProperty("rightSplit"))) {
        gridInfo.rightSplit = app.getAppProperty("rightSplit");
    }
    
    for (var i = 1; i < gridInfo.columns.length; i++) {
        vaAutoFit.push(i);
    }
    
    // pivot grid 초기화
    vcGrdList.init(gridInfo);
    
    vcGrdList.autoFit = vaAutoFit;
    
    // pivot grid redraw
    vcGrdList.redraw();
    
}

/**
 * GridConfig 객체를 생성하여 리턴한다.
 * @param {cols:{column:string}[], rows:{column:string, label:string}[], values:{column:string, label:string}[], statis:{column:string, label:string}[]} config
 * @param [path:string][] dataCols 각 컬럼의 값 경로
 * @param {name:string, dataType:string|number|decimal}[] dsColumns
 * @param {cpr.data.DataSet} dataSet 피벗 데이터 셋
 * @return cpr.controls.gridpart.GridConfig
 */
function createGridConfig(config, dataCols, dsColumns, dataSet) {
    var rowColLeng = config.rows.length; // 행으로 처리될 컬럼의 개수
    
    /**
     * Grid의 header cell 정보
     * {label:string,
     *  target:"columnName",
     *  control?:string, // Control Type
     *  sub:{label:string,..}[]}[]
     */
    var headerCells = [];
    var hRowCnt = 0;
    
    for (var idx = 0; idx < dataCols.length; idx++) {
        var dataCol = dataCols[idx]; // Path:string[]
        var dataColumn = dsColumns[idx]; // {name:string, dataType:string|number|decimal}
        
        if (hRowCnt < dataCol.length) {
            hRowCnt = dataCol.length;
        }
        
        if (rowColLeng > idx && dataCol.length == 1) {
            
            var headerCell = {
                label: config.rows[idx].label,
                target: dataColumn.name,
                sub: null
            };
            if (config.rows[idx].hasOwnProperty("suppressible")) {
                headerCell.suppressible = config.rows[idx]["suppressible"];
            }
            if (config.rows[idx].hasOwnProperty("suppressRef")) {
                headerCell.suppressRef = config.rows[idx]["suppressRef"];
            }
            // 단일 구조
            headerCells[headerCells.length] = headerCell;
            if (headerCell.label == "이름")
                headerCell.columnType = "headerRow";
            else
                headerCell.columnType = "headerKey";
            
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
                        nextContainer = headerCell.sub;
                        if (nextContainer == null) {
                            nextContainer = [];
                            headerCell.sub = nextContainer;
                        }
                        break check;
                    }
                }
                if (match == false) {
                    nextContainer = [];
                    headerCell = {
                        label: label,
                        target: null,
                        sub: nextContainer
                    };
                    parentCellContainer[parentCellContainer.length] = headerCell;
                }
                parentCellContainer = nextContainer;
            }
            
            if (headerCell) {
                headerCell.sub = null;
                headerCell.target = dataColumn.name;
                
                var matchLabel = false;
                config.statis.forEach(function(each) {
                    var label = each["label"];
                    if (label == headerCell["label"]) {
                        matchLabel = true;
                        return false;
                    }
                });
                
                if (!matchLabel) {
                    headerCell.columnType = "headerValue"; // 값을 출력하는 DetailCell은 이미지 적용을 위해 htmlsnippet으로 처리
                    var targetColNm = headerCell.target;
                    
                    var headerMaxWidth = 0;
                    // 그리드 셀 width 셋팅을 위한 적용
                    
                    dataSet.getRowDataRanged().forEach(function(rowData) {
                        if (!ValueUtil.isNull(rowData[targetColNm])) {
                            var strLng = rowData[targetColNm].length;
                            if (strLng > headerMaxWidth) {
                                headerMaxWidth = rowData[targetColNm].length;
                            }
                        }
                    });
                    
                    headerCell.maxWidth = headerMaxWidth;
                    
                } else {
                    headerCell.columnType = "headerStatis";
                }
            } else {
                console.log("GridCell is null!!!");
            }
        }
    }
    
    // 통계 컬럼 맨뒤로 이동        
    var statisRowIdx = headerCells.findIndex(function(each) {
        var vsViewStatisTotal = app.getAppProperty("viewStatisTotal");
        var vsTotalTitle = "총계";
        
        if (!ValueUtil.isNull(vsViewStatisTotal)) {
            vsTotalTitle = "총계(" + vsViewStatisTotal + ")";
        }
        return each["label"] == vsTotalTitle;
    })
    
    var statisItem = headerCells.splice(statisRowIdx, 1);
    headerCells.push(statisItem[0]);
    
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
        
        var vnWidth = "30px";
        var voHeaderCell = headerCells[i];
        var vsHdrColType = voHeaderCell["columnType"];
        if (vsHdrColType == "headerRow") {
            vnWidth = "100px";
        } else if (vsHdrColType == "headerValue") {
            var maxWidth = voHeaderCell["maxWidth"];
            if (maxWidth < 4) {
                vnWidth = "50px";
            } else if (maxWidth < 7) {
                vnWidth = "60px";
            } else if (maxWidth < 10) {
                vnWidth = "80px";
            }
        } else {
            vnWidth = "50px";
        }
        if (voHeaderCell.sub && voHeaderCell.sub.length > 0) {
            
            // 통계컬럼 데이터
            voHeaderCell.sub.forEach(function(headerCell) {
                if (headerCell["label"] == "8") return false;
                
                gridInfo.columns[gridInfo.columns.length] = {
                    width: vnWidth
                };
            });
            
        } else {
            gridInfo.columns[gridInfo.columns.length] = {
                width: vnWidth
            };
        }
    }
    
    // 마지막 통계 컬럼 총 수강시간 width 추가
    gridInfo.columns[gridInfo.columns.length - 1] = {
        width: "80px"
    };
    gridInfo.columns[gridInfo.columns.length] = {
        width: "80px"
    };
    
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
                            cell.control = (function() {
                                var hspHeader = new cpr.controls.HTMLSnippet("hsptHeader" + idx);
                                /**@type String*/
                                var label = headerCell["label"];
                                var vaSplitLabel = label.split(",");
                                var vsSubStrLabelM = vaSplitLabel[0].substr(vaSplitLabel[0].length - 4, 2);
                                var vsSubStrLabelD = vaSplitLabel[0].substr(vaSplitLabel[0].length - 2, 2);
                                var vsSubStrLabel = vsSubStrLabelM + "/" + vsSubStrLabelD
                                
                                // 월요일 텍스트 색상 변경
                                if (vaSplitLabel[1].indexOf("일") != -1) {
                                    hspHeader.value = "<a><span style = \"color : black\">" + vsSubStrLabel + "<\/span><\/br><span style = \"color : red\">(" + vaSplitLabel[1] + ")<\/span><a>";
                                } else if (vaSplitLabel[1].indexOf("토") != -1) {
                                    hspHeader.value = "<a><span style = \"color : black\">" + vsSubStrLabel + "<\/span><\/br><span style = \"color : blue\">(" + vaSplitLabel[1] + ")<\/span><a>";
                                } else {
                                    hspHeader.value = "<a><span style = \"color : black\">" + vsSubStrLabel + "<\/span><\/br><span style = \"color : black\">(" + vaSplitLabel[1] + ")<\/span><a>";
                                }
                                hspHeader.exportValue = vsSubStrLabel + "(" + vaSplitLabel[1] + ")";
                                hspHeader.style.css({
                                    "vertical-align": "middle",
                                    "text-align": "center"
                                });
                                hspHeader.userData("headerDate", vaSplitLabel[0]);
                                hspHeader.userData("headerDay", vaSplitLabel[1]);
                                
                                hspHeader.addEventListener("click", function(e) {
                                    
                                    var event = new cpr.events.CAppEvent("header-click");
                                    event.userData = {
                                        "date": vaSplitLabel[0],
                                        "day": vaSplitLabel[1]
                                    }
                                    
                                    app.dispatchEvent(event);
                                });
                                
                                return hspHeader;
                            })();
                        }
                    }
                };
            } else if (vsHdrColType == "headerStatis") {
                var vsHdrText, vsStyleClass;
                
                if (headerCell.label == "1") {
                    vsHdrText = moCode[0]["label"];
                    vsStyleClass = "attendance-item1";
                    
                } else if (headerCell.label == "2") {
                    vsHdrText = moCode[1]["label"];
                    vsStyleClass = "attendance-item2";
                    
                } else if (headerCell.label == "3") {
                    vsHdrText = moCode[2]["label"];
                    vsStyleClass = "attendance-item3";
                    
                } else if (headerCell.label == "4") {
                    vsHdrText = moCode[3]["label"];
                    vsStyleClass = "attendance-item4";
                    
                } else if (headerCell.label == "5") {
                    vsHdrText = moCode[4]["label"];
                    vsStyleClass = "attendance-item5";
                    
                } else if (headerCell.label == "6") {
                    vsHdrText = "기타";
                    vsStyleClass = "attendance-item6";
                    
                } else if (headerCell.label == "7") {
                    vsHdrText = "T";
                    vsStyleClass = "attendance-time";
                    
                } else {
                    vsHdrText = "D"
                    vsStyleClass = "attendance-day";
                }
                var cellInfo = {
                    constraint: {},
                    configurator: function(cell) {
                        if (headerCell.target) {
                            cell.targetColumnName = headerCell.target;
                            cell.sortable = false;
                        }
                        cell.control = (function() {
                            var optStatisHdr = new cpr.controls.Output("optStatis");
                            optStatisHdr.value = vsHdrText;
                            optStatisHdr.style.setClasses([vsStyleClass]);
                            optStatisHdr.style.css({
                                "text-align": "center"
                            });
                            return optStatisHdr;
                        })();
                        cell.controlConstraint = {
                            "horizontalAlign": "center",
                            "verticalAlign": "center",
                            "width": 20,
                            "height": 20
                        };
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
                        if (vsHdrColType == "headerKey")
                            cell.visible = false;
                        cell.text = headerCell.label;
                    }
                };
            }
            
            cellInfo.constraint.rowIndex = startRowIdx;
            cellInfo.constraint.colIndex = startColIdx;
            cellInfo.constraint.rowSpan = maxRowSpan - getMaxDepth(headerCell) + 1;
            cellInfo.constraint.colSpan = getColSpan(headerCell);
            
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
                
                if (!ValueUtil.isNull(vsHdrColType)) {
                    detailCell.columnType = vsHdrColType;
                }
                
                if (headerCell.label == "7" || headerCell.label == "8") {
                    detailCell.totalStatis = true;
                }
                
                detailCells[cellInfo.constraint.colIndex] = detailCell;
            }
            
            headerInfo.cells[headerInfo.cells.length] = cellInfo;
            
            if (headerCell.sub && headerCell.sub.length > 0) {
                var maxRowSpanBack = maxRowSpan;
                
                startRowIdx += cellInfo.constraint.rowSpan;
                startColIdx = cellInfo.constraint.colIndex;
                maxRowSpan -= cellInfo.constraint.rowSpan;
                
                headerCell.sub.forEach(cellCreator); // header group을 처리하기 위해 재귀호출
                
                maxRowSpan = maxRowSpanBack; // 재귀호출 후 값 원복
            }
            
            // 다음셀 연산을 위해 인덱스 값 초기화
            startRowIdx = cellInfo.constraint.rowIndex;
            startColIdx = cellInfo.constraint.colIndex + cellInfo.constraint.colSpan;
        }
        
        // 인덱스 헤더 컬럼 추가        
        headerInfo.cells[0] = {
            "constraint": {
                "rowIndex": 0,
                "colIndex": 0,
                "rowSpan": 2,
                "colSpan": 1
            },
            "configurator": function(cell) {
                cell.filterable = false;
                cell.sortable = false;
                cell.text = "번호";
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
                height: "50px"
            }], // detail은 한 행
            cells: []
        };
        
        // 인덱스 디테일 컬럼 추가        
        detailInfo.cells[0] = {
            "constraint": {
                "rowIndex": 0,
                "colIndex": 0
            },
            "configurator": function(cell) {
                cell.columnType = "rowindex";
            }
        }
        
        detailCells.forEach(function(detailCell, idx) {
            
            var cellInfo = {
                constraint: {
                    rowIndex: 0,
                    colIndex: idx
                },
                configurator: function(cell) {
                    cell.columnName = detailCell.column;
                    
                    if (detailCell.columnType == "headerValue") {
                        cell.control = (function() {
                            var hTMLSnippet_1 = new cpr.controls.HTMLSnippet("hspt3");
                            
                            hTMLSnippet_1.bind("value").toExpression([
                                "getValue('" + detailCell.column + "').substr(2) != '' ? ",
                                "\"<div class = attendance-cover> \\n<div class = attendance-item>\" + getValue('" + detailCell.column + "').substr(0,2) + \"<\/div>\\n<div class = attendance-text>(\" + getValue('" + detailCell.column + "').substr(2)  + \")<\/div> \\n<\/div>\"",
                                ":",
                                "\"<div class = attendance-cover> \\n<div class = attendance-item>\" + getValue('" + detailCell.column + "').substr(0,2) + \"<\/div>\\n<\/div>\""
                            ].join("\n"));
                            hTMLSnippet_1.bind("exportValue").toExpression([
                                "getValue('" + detailCell.column + "').substr(2) != '' ?",
                                "getValue('" + detailCell.column + "').substr(0,2) + '(' + getValue('" + detailCell.column + "').substr(2) + ')' :",
                                "getValue('" + detailCell.column + "').substr(0,2)"
                            ].join("\n"));
                            hTMLSnippet_1.style.bindClass().toExpression([
                                "switch(getValue('" + detailCell.column + "').substr(0,2)){",
                                "\tcase '출석' : \"attendance-item1\"",
                                "\tcase '결석' : \"attendance-item2\"",
                                "\tcase '지각' : \"attendance-item3\"",
                                "\tcase '조퇴' : \"attendance-item4\"",
                                "\tcase '외출' : \"attendance-item5\"",
                                "\tcase '휴가' : \"attendance-item6\"",
                                "\tcase '지조' : \"attendance-item6\"",
                                "\tcase '지외' : \"attendance-item6\"",
                                "\tcase '외조' : \"attendance-item6\"",
                                "\tcase '방학' : \"attendance-item6\"",
                                "\tdefault : \"\"",
                                " }"
                            ].join("\n"));
                            return hTMLSnippet_1;
                        })();
                        
                    } else if (detailCell.columnType == "headerStatis") {
                        
                        if (app.getAppProperty("showStatisPersent") && detailCell.totalStatis) {
                            cell.control = (function() {
                                var optTotal = new cpr.controls.Output("optTotal");
                                optTotal.bind("value").toExpression("getRate(getValue('" + detailCell.column + "'))");
                                optTotal.style.css({
                                    "text-align": "center"
                                });
                                return optTotal;
                            })();
                        }
                    }
                    
                    if (detailCell.suppressible) {
                        cell.suppressible = true;
                    }
                    if (detailCell.hasOwnProperty("suppressRef")) {
                        cell.suppressRef = detailCell["suppressRef"];
                    }
                }
            };
            detailInfo.cells[detailInfo.cells.length] = cellInfo;
        });
        
        return detailInfo;
    }();
    
    var voDs = app.lookup("ds");
    
    //    console.log("ds : ", voDs.getRowDataRanged());
    
    if (app.getAppProperty("showFooter")) {
        gridInfo.footer = function() {
            var footerInfo = {
                rows: [{
                    height: "25px"
                }, {
                    height: "25px"
                }], // detail은 한 행
                cells: []
            };
            
            var vnColSpan = detailCells.filter(function(each) {
                return each.columnType == "headerRow";
            }).length;
            
            // 인덱스 디테일 컬럼        
            footerInfo.cells[0] = {
                "constraint": {
                    "rowIndex": 0,
                    "colIndex": 0,
                    "rowSpan": 1,
                    "colSpan": 1 + vnColSpan
                },
                "configurator": function(cell) {
                    cell.expr = "\"합 계\"";
                }
            }
            
            footerInfo.cells[1] = {
                "constraint": {
                    "rowIndex": 1,
                    "colIndex": 0,
                    "rowSpan": 1,
                    "colSpan": 1 + vnColSpan
                },
                "configurator": function(cell) {
                    cell.expr = "\"출석률\"";
                }
            }
            
            //            console.log("detail : ", detailCells);
            //            console.log("header : ", headerCell);
            var vnRowCnt = voDs.getRowCount();
            detailCells.forEach(function(detailCell, idx) {
                
                if (detailCell.columnType == "headerValue") {
                    var cellInfo = {
                        constraint: {
                            rowIndex: 0,
                            colIndex: idx
                        },
                        configurator: function(cell) {
                            var colNm = detailCell.column;
                            var findCnt = voDs.findAllRow("getValue('" + colNm + "').substr(0,2) == '출석'").length;
                            cell.expr = findCnt + " + '/' + " + vnRowCnt;
                        }
                    };
                    
                    footerInfo.cells[footerInfo.cells.length] = cellInfo;
                    
                    var cellInfo2 = {
                        constraint: {
                            rowIndex: 1,
                            colIndex: idx
                        },
                        configurator: function(cell) {
                            var colNm = detailCell.column;
                            var findCnt = voDs.findAllRow("getValue('" + colNm + "').substr(0,2) == '출석'").length;
                            if (vnRowCnt != 0)
                                cell.expr = "round(" + findCnt + "/" + vnRowCnt + "*10000)/100 + '%'";
                            else
                                cell.expr = "'0%'";
                        }
                    };
                    
                    footerInfo.cells[footerInfo.cells.length] = cellInfo2;
                    
                } else if (detailCell.columnType == "headerStatis" && detailCell.totalStatis) {
                    var cellInfo = {
                        constraint: {
                            rowIndex: 0,
                            colIndex: idx
                        },
                        configurator: function(cell) {
                            var colNm = detailCell.column;
                            var atendCnt = 0;
                            var totalCnt = 0;
                            for (var idx = 0; idx < voDs.getRowCount(); idx++) {
                                atendCnt += Number(voDs.getColumnData(colNm)[idx].split('/')[0]);
                                totalCnt += Number(voDs.getColumnData(colNm)[idx].split('/')[1]);
                            }
                            cell.expr = atendCnt + " + '/' + " + totalCnt;
                        }
                    };
                    footerInfo.cells[footerInfo.cells.length] = cellInfo;
                    
                    var cellInfo2 = {
                        constraint: {
                            rowIndex: 1,
                            colIndex: idx
                        },
                        configurator: function(cell) {
                            var colNm = detailCell.column;
                            var atendCnt = 0;
                            var totalCnt = 0;
                            for (var idx = 0; idx < voDs.getRowCount(); idx++) {
                                atendCnt += Number(voDs.getColumnData(colNm)[idx].split('/')[0]);
                                totalCnt += Number(voDs.getColumnData(colNm)[idx].split('/')[1]);
                            }
                            if (totalCnt != 0)
                                cell.expr = "round(" + atendCnt + "/" + totalCnt + "*10000)/100 + '%'";
                            else
                                cell.expr = "'0%'";
                        }
                    };
                    footerInfo.cells[footerInfo.cells.length] = cellInfo2;
                }
            });
            
            return footerInfo;
        }();
    }
    
    return gridInfo;
}

/**
 * 전달받은 gridCell이 포함하는 최하단 노드의 개수를 리턴한다.
 * @param {label:string, target:"columnName", sub:{label:string,..}[]} gridCell
 * @return
 */
function getColSpan(gridCell) {
    var colSpan = 0;
    
    if (gridCell.sub == null || gridCell.sub.length == 0) {
        colSpan += 1;
    } else {
        var sub = gridCell.sub;
        for (var idx = 0; idx < sub.length; idx++) {
            colSpan += getColSpan(sub[idx]);
        }
    }
    
    return colSpan;
}

/**
 * 전달받은 gridCell이 포함하는 최하단 노드까지의 깊이를 리턴한다.
 * @param {label:string, target:"columnName", sub:{label:string,..}[]} gridCell
 */
function getMaxDepth(gridCell) {
    var sub = gridCell.sub;
    if (sub == null || sub.length == 0) {
        return 1;
    }
    var depth = 0;
    for (var i = 0; i < sub.length; i++) {
        var subcell = sub[i];
        var subCellDepth = getMaxDepth(subcell);
        if (depth < subCellDepth) {
            depth = subCellDepth;
        }
    }
    
    return depth + 1;
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e) {
    var grdList = e.control;
    
    var voDataSet = grdList.dataSet;
    var vcTargetCtrl = grdList.detail.getControl(e.cellIndex);
    /**@type cpr.data.DataSet*/
    var voReasonDataSet = app.getAppProperty("reasonDataSet");
    var vsReasonColNm = app.getAppProperty("colReason");
    
    if (vcTargetCtrl instanceof cpr.controls.HTMLSnippet) {
        var colVal = voDataSet.getValue(e.rowIndex, e.columnName);
        
        var vnReasonCode, vsReasonNm;
        if (voReasonDataSet && !ValueUtil.isNull(vsReasonColNm)) {
            vsReasonNm = colVal.substr(2);
            
            var voRow = voReasonDataSet.findFirstRow("CMMNS_CD_VALUE_NM =='" + vsReasonNm + "'");
            if (voRow) {
                vnReasonCode = voRow.getValue("CMMNS_CD_VALUE");
            }
        }
        
        var vnValue, vsLabel;
        vsLabel = colVal.substr(0, 2);
        
        moCode.forEach(function(each) {
            if (each["label"] == vsLabel) {
                vnValue = each["code"];
            }
        });
        
        var hdrCtrl = grdList.header.getControl(e.cellIndex);
        
        var vsName = voDataSet.getValue(e.rowIndex, msNameColNm);
        var event = new cpr.events.CAppEvent("detail-click");
        event.userData = {
            name: vsName,
            date: hdrCtrl.userData("headerDate"),
            day: hdrCtrl.userData("headerDay"),
            value: vnValue,
            label: vsLabel,
            reasonCode: vnReasonCode,
            reasonNm: vsReasonNm,
            SRVC_PVSN_NO: voDataSet.getValue(grdList.getSelectedRowIndex(), "column10"),
            CASE_MNG_NO: voDataSet.getValue(grdList.getSelectedRowIndex(), "column11"),
            CASE_MNG_ODRNO: voDataSet.getValue(grdList.getSelectedRowIndex(), "column12"),
            RESRCE_NO: voDataSet.getValue(grdList.getSelectedRowIndex(), "column13")
        }
        app.dispatchEvent(event);
    }
}

// 표현식에서 사용할 수 있는 사용자 정의 함수를 등록합니다.
cpr.expression.ExpressionEngine.INSTANCE.registerFunction("getRate", function(data) {
    
    if (ValueUtil.isNull(data)) return data;
    
    var vsData = data;
    var returnVal;
    var vaData = data.split("/");
    var vsRate = "(0%)";
    if (vaData[1] != 0)
        vsRate = "(" + ((vaData[0] / vaData[1]) * 100).toFixed(2) + "%)";
    returnVal = data + "\n" + vsRate;
    return returnVal;
});