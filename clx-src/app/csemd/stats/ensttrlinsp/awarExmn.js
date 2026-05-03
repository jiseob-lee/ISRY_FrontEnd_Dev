/************************************************
 * @파일명 : awarExmn.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2023. 2. 7. 오후 3:13:59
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
            
            util.Control.redraw(app, "grpData");
        }
    });
}
/**
 * 조회한 문항정보를 토대로 화면 설정
 */
function setQesitm() {
    
    // 데이터셋 추가
    createDataSet();
    
    // 그리드 추가
    createGrid();
    
}

/**
 * 통계 데이터를 입력 할 데이터셋 생성하고 subList에 연결
 */
function createDataSet() {
    var qesitmCount = app.lookup("dsQesitmInfo").getRowCount();
    
    for (var idx = 0; idx < qesitmCount; idx++) {
        var dataSet = new cpr.data.DataSet("dsAwarExmnQesitm" + idx);
        
        dataSet.parseData({
            "columns": [{
                    "name": "SRVY_QESITM_EXMPL_CN",
                    "dataType": "string",
                    "displayOnly": false
                },
                {
                    "name": "PERCENT",
                    "dataType": "expression",
                    "displayOnly": true,
                    "expression": "TOTAL == 0 ? 0 : round(COUNT/TOTAL*10000)/100"
                },
                {
                    "name": "COUNT",
                    "dataType": "number",
                    "displayOnly": false
                },
                {
                    "name": "TOTAL",
                    "dataType": "expression",
                    "displayOnly": true,
                    "expression": "getSum(\"COUNT\")"
                }
            ]
        });
        app.register(dataSet);
        
        app.lookup("subList").addResponseData(dataSet, false);
    }
}

/**
 * 통계 데이터를 입력 할 그리드 생성
 */
function createGrid() {
    var qesitmCount = app.lookup("dsQesitmInfo").getRowCount();
    
    var linker = {};
    
    var grpData = app.lookup("grpData");
    (function(container) {
        for (var idx = 0; idx < qesitmCount; idx++) {
            
            var group_8 = new cpr.controls.Container("grp1" + idx);
            var verticalLayout_3 = new cpr.controls.layouts.VerticalLayout();
            group_8.setLayout(verticalLayout_3);
            (function(container) {
                var group_9 = new cpr.controls.Container("grp3" + idx);
                var formLayout_7 = new cpr.controls.layouts.FormLayout();
                formLayout_7.scrollable = false;
                formLayout_7.setColumns(["1fr", "0px"]);
                formLayout_7.setColumnAutoSizing(1, true);
                formLayout_7.setRows(["1fr"]);
                group_9.setLayout(formLayout_7);
                (function(container) {
                    var userDefinedControl_4 = linker.userDefinedControl_4 = new udc.com.comFormTitle("comFormTitle" + idx);
                    userDefinedControl_4.bind("title").toDataSet(app.lookup("dsQesitmInfo"), "QESITM_CN", idx);
                    container.addChild(userDefinedControl_4, {
                        "colIndex": 0,
                        "rowIndex": 0
                    });
                    var output_4 = linker.output_4 = new cpr.controls.Output("opt1" + idx);
                    output_4.displayExp = "text + \"명\"";
                    output_4.bind("value").toDataSet(app.lookup("dsAwarExmnQesitm" + idx), "TOTAL", 0);
                    container.addChild(output_4, {
                        "colIndex": 1,
                        "rowIndex": 0
                    });
                })(group_9);
                container.addChild(group_9, {
                    "width": "1380px",
                    "height": "25px"
                });
                var grid_1 = linker.grid_1 = new cpr.controls.Grid("grd1" + idx);
                grid_1.readOnly = true;
                grid_1.init({
                    "dataSet": app.lookup("dsAwarExmnQesitm" + idx),
                    "resizableColumns": "all",
                    "columns": [{
                            "width": "300px"
                        },
                        {
                            "width": "100px"
                        },
                        {
                            "width": "100px"
                        }
                    ],
                    "header": {
                        "rows": [{
                            "height": "26px"
                        }],
                        "cells": [{
                                "constraint": {
                                    "rowIndex": 0,
                                    "colIndex": 0
                                },
                                "configurator": function(cell) {
                                    cell.filterable = false;
                                    cell.sortable = false;
                                    cell.targetColumnName = "SRVY_QESITM_EXMPL_CN";
                                    cell.text = "구분";
                                }
                            },
                            {
                                "constraint": {
                                    "rowIndex": 0,
                                    "colIndex": 1
                                },
                                "configurator": function(cell) {
                                    cell.filterable = false;
                                    cell.sortable = false;
                                    cell.targetColumnName = "PERCENT";
                                    cell.text = "Percent";
                                }
                            },
                            {
                                "constraint": {
                                    "rowIndex": 0,
                                    "colIndex": 2
                                },
                                "configurator": function(cell) {
                                    cell.filterable = false;
                                    cell.sortable = false;
                                    cell.targetColumnName = "COUNT";
                                    cell.text = "Count";
                                }
                            }
                        ]
                    },
                    "detail": {
                        "rows": [{
                            "height": "25px"
                        }],
                        "cells": [{
                                "constraint": {
                                    "rowIndex": 0,
                                    "colIndex": 0
                                },
                                "configurator": function(cell) {
                                    cell.columnName = "SRVY_QESITM_EXMPL_CN";
                                    cell.style.css({
                                        "text-align": "left"
                                    });
                                }
                            },
                            {
                                "constraint": {
                                    "rowIndex": 0,
                                    "colIndex": 1
                                },
                                "configurator": function(cell) {
                                    cell.columnName = "PERCENT";
                                    cell.control = (function() {
                                        var output_5 = new cpr.controls.Output("opt9" + idx);
                                        output_5.value = "Output";
                                        output_5.displayExp = "text + \"%\"";
                                        output_5.style.css({
                                            "text-align": "center"
                                        });
                                        output_5.bind("value").toDataColumn("PERCENT");
                                        return output_5;
                                    })();
                                    cell.controlConstraint = {};
                                }
                            },
                            {
                                "constraint": {
                                    "rowIndex": 0,
                                    "colIndex": 2
                                },
                                "configurator": function(cell) {
                                    cell.columnName = "COUNT";
                                    cell.control = (function() {
                                        var output_6 = new cpr.controls.Output("opt10" + idx);
                                        output_6.value = "Output";
                                        output_6.displayExp = "text + \"명\"";
                                        output_6.style.css({
                                            "text-align": "center"
                                        });
                                        output_6.bind("value").toDataColumn("COUNT");
                                        return output_6;
                                    })();
                                    cell.controlConstraint = {};
                                }
                            }
                        ]
                    }
                });
                grid_1.style.setClasses(["short-row"]);
                container.addChild(grid_1, {
                    "autoSize": "height",
                    "width": "1380px",
                    "height": "75px",
                    "minHeight": 75
                });
            })(group_8);
            container.addChild(group_8, {
                "autoSize": "height",
                "width": "1260px",
                "height": "105px"
            });
        }
    })(grpData);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var paraCn = app.getAppProperty("PARA_CN");
    
    util.Submit.addParameter(app, "subOnload", "QUSTNB_KND_SE_CD", paraCn);
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 조회한 문항정보를 토대로 화면 설정
            setQesitm();
            
            util.Control.redraw(app, "grpData");
            
            // 검색조건 초기화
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
    
    util.DataMap.reset(app, "dmSearch");
    
    app.lookup("cmnDaterangePicker").startDate = moment().subtract(1, "month").format("YYYYMMDD");
    
    var cmbInst = app.lookup("cmb1");
    if (cmbInst.getItemCount() == 2) cmbInst.selectItem(1);
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb2 = app.lookup("cmb2");
    
    if (cmb2.getItemCount() == 2) cmb2.selectItem(1);
    else if (!cmb2.getItemByValue(cmb2.value)) cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb2 = e.control;
    var cmb1 = app.lookup("cmb1");
    
    if (cmb2.value)
        cmb1.selectItemByValue(cmb2.getSelectionFirst().row.getValue("INST_NO"), false);
}