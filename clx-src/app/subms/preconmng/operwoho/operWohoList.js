/************************************************
 * @파일명 : operHrCnt.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2023. 6. 22. 오후 1:16:31
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var voUserInfoMap = util.Auth.getUserInfo(app);
var voUserInfo = voUserInfoMap.getDatas();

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
            drawGrid();
            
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
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */
function selectMdiItem(pnItemId, pbIsSave) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    if (pnItemId == 1 && pbIsSave) {
        doList("save");
    }
}
exports.selectMdiItem = selectMdiItem;

function drawGrid() {
    var grdList = app.lookup("grdList");
    var dsList = app.lookup("dsList");
    var dsPivot = app.lookup("dsPivot");
    
    // 동적으로 생성한 컬럼 그리드에서 삭제(그리드 초기화)
    grdList.resetGrid();
    
    var eduCnt = createPivotDs();
    
    for (var idx = 0; idx < dsPivot.getColumnCount(); idx++) {
        var colNm = dsPivot.getColumnNames()[idx];
        var semstr = colNm.substr(4, 2);
        var eduRelm = colNm.substr(7, 2);
        var goalOperSe = colNm.substr(10, 1);
        if (colNm.substr(0, 4) == 'col_') {
            if (eduRelm == '00') {
                grdList.addColumn({
                    columnLayout: [{
                        width: "100px"
                    }],
                    header: [{
                        constraint: {
                            rowIndex: 0,
                            colIndex: grdList.columnCount
                        },
                        configurator: function(cell) {
                            cell.text = dsList.findFirstRow("GOAL_OPER_SE == \"" + goalOperSe + "\" && SEMSTR_SE_CD == \"" + semstr + "\"").getValue("SEMSTR_SE_CD_NM");
                        }
                    }, {
                        constraint: {
                            rowIndex: 1,
                            colIndex: grdList.columnCount
                        },
                        configurator: function(cell) {
                            cell.targetColumnName = colNm;
                            cell.text = dsList.findFirstRow("EDU_PROGRM_SE_CD == \"" + eduRelm + "\"").getValue("EDU_PROGRM_SE_CD_NM");
                        }
                    }],
                    detail: [{
                        constraint: {
                            rowIndex: 0,
                            colIndex: grdList.columnCount
                        },
                        configurator: function(cell) {
                            cell.columnName = colNm;
                        }
                    }]
                });
            } else {
                grdList.addColumn({
                    columnLayout: [{
                        width: "100px"
                    }],
                    header: [{
                        constraint: {
                            rowIndex: 1,
                            colIndex: grdList.columnCount
                        },
                        configurator: function(cell) {
                            cell.targetColumnName = colNm;
                            cell.text = dsList.findFirstRow("EDU_PROGRM_SE_CD == \"" + eduRelm + "\"").getValue("EDU_PROGRM_SE_CD_NM");
                        }
                    }],
                    detail: [{
                        constraint: {
                            rowIndex: 0,
                            colIndex: grdList.columnCount
                        },
                        configurator: function(cell) {
                            cell.columnName = colNm;
                        }
                    }]
                });
            }
            if (ValueUtil.isNull(dsPivot.getColumnNames()[idx + 1]) || dsPivot.getColumnNames()[idx + 1].substr(7, 2) == '00') {
                var colLayout = grdList.getColumnLayout()
                colLayout.header[grdList.columnCount - eduCnt + (idx - 7 - eduCnt) / eduCnt].colSpan = eduCnt;
                grdList.setColumnLayout(colLayout);
                grdList.moveColumn(grdList.columnCount - eduCnt + (idx - 7 - eduCnt) / eduCnt, 9);
                grdList.moveColumn(grdList.columnCount - eduCnt + (idx - 7 - eduCnt) / eduCnt, 8);
            }
        }
    }
}

function createPivotDs(rowDataRanged) {
    var dsList = app.lookup("dsList");
    var dsPivot = app.lookup("dsPivot");
    
    // 동적으로 생성한 데이터 셋 컬럼 삭제
    var pvColNms = dsPivot.getColumnNames();
    for (var i = 0; i < pvColNms.length; i++) {
        if (pvColNms[i].substr(0, 4) == 'col_') {
            dsPivot.deleteColumn(pvColNms[i]);
        }
    }
    
    var colNms = [{
            "name": "RESRCE_NO"
        },
        {
            "name": "BIZ_YR"
        },
        {
            "name": "INST_NM"
        },
        {
            "name": "SRVC_EXCN_BIZ_NM"
        },
        {
            "name": "PVSN_RESRCE_NM"
        },
        {
            "name": "EDU_PRD"
        },
        {
            "name": "PIC_FLNM"
        },
        {
            "name": "PIC_TELNO"
        }
    ];
    var rowDatas = [];
    
    var eduCnt = 0;
    
    for (var idx = 0; idx < dsList.getRowCount(); idx++) {
        var row = dsList.getRow(idx);
        
        var semstr = row.getValue("SEMSTR_SE_CD");
        var eduRelm = row.getValue("EDU_PROGRM_SE_CD");
        var goalOperSe = row.getValue("GOAL_OPER_SE");
        
        var colNm = "col_" + semstr + "_" + eduRelm + "_" + goalOperSe;
        
        if (row.getValue("RESRCE_NO") == dsList.getValue(0, "RESRCE_NO")) {
            colNms.push({
                "name": colNm
            });
            if (semstr == '00' && goalOperSe == '0') {
                eduCnt++;
            }
        }
        if (ValueUtil.isNull(dsList.getValue(idx + 1, "RESRCE_NO")) || row.getValue("RESRCE_NO") != dsList.getValue(idx + 1, "RESRCE_NO")) {
            var rowData = {};
            
            rowData.RESRCE_NO = row.getValue("RESRCE_NO");
            rowData.BIZ_YR = row.getValue("BIZ_YR");
            rowData.INST_NM = row.getValue("INST_NM");
            rowData.SRVC_EXCN_BIZ_NM = row.getValue("SRVC_EXCN_BIZ_NM");
            rowData.PVSN_RESRCE_NM = row.getValue("PVSN_RESRCE_NM");
            rowData.EDU_PRD = row.getValue("EDU_PRD");
            rowData.PIC_FLNM = row.getValue("PIC_FLNM");
            rowData.PIC_TELNO = row.getValue("PIC_TELNO");
            for (var i = 0; i < colNms.length; i++) {
                if (colNms[i].name.substr(0, 4) == "col_") {
                    rowData[colNms[i].name] = dsList.findFirstRow("RESRCE_NO == \"" + row.getValue("RESRCE_NO") + "\" && SEMSTR_SE_CD == \"" + colNms[i].name.substr(4, 2) + "\" && EDU_PROGRM_SE_CD == \"" + colNms[i].name.substr(7, 2) + "\" && GOAL_OPER_SE == \"" + colNms[i].name.substr(10, 1) + "\"").getValue("OPER_HR_CNT");
                }
            }
            
            rowDatas.push(rowData);
        }
    };
    
    dsPivot.parseData({
        "columns": colNms,
        "rows": rowDatas
    });
    
    return eduCnt;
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
            doList();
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
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmbBizYr");
    if (cmbBizYr.getItemByValue(moment().year())) {
        cmbBizYr.selectItemByValue(moment().year());
    } else if (cmbBizYr.getItemCount() > 1) {
        cmbBizYr.selectItem(1);
    }
    
    var cmbInst = app.lookup("cmbInst");
    if (voUserInfo["INST_TYPE_SE_CD"] == '8') {
        cmbInst.selectItemByValue(voUserInfo["INST_NO"]);
        cmbInst.readOnly = true
    }
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e) {
    var grdList = e.control;
    var vcEmbDtl;
    
    if (util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN") != "Y") {
        util.Msg.alert(app, "상세조회 권한이 없습니다.");
        return;
    }
    
    if (e.cellIndex == 6) {
        vcEmbDtl = app.lookup("embapp1");
        vcEmbDtl.ready(function() {
            var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
            
            if (voEmbApp.hasAppMethod("setDtlData")) {
                voEmbApp.callAppMethod("setDtlData", grdList.getSelectedRow().getRowData());
            }
        });
        
        // 게시판 작성 탭 이동
        selectMdiItem(2);
        
    } else if (e.cellIndex == 7) {
        vcEmbDtl = app.lookup("embapp2");
        vcEmbDtl.ready(function() {
            var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
            
            if (voEmbApp.hasAppMethod("setDtlData")) {
                voEmbApp.callAppMethod("setDtlData", grdList.getSelectedRow().getRowData());
            }
        });
        
        // 게시판 작성 탭 이동
        selectMdiItem(3);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbBizYrSelectionChange(e) {
    app.lookup("cmbExcnBiz").selectItem(0);
    app.lookup("cmbResrce").selectItem(0);
    app.lookup("cmbEduRelm").selectItem(0);
}