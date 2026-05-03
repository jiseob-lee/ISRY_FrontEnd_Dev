/************************************************
 * @파일명 : ITGCMS_SC_103_03.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 10. 오전 10:38:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var width = null;
var changeCheck = false;
var controlIdList = [];
var screenType = ""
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
            app.lookup("grpSearch").redraw();
            drawGrpData();
            
        }
    });
}


/**
 * 데이터 저장
 */
function doSave() {
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    
    controlIdList.forEach(function(each, i) {
        if (each.type == "radiobutton") {
            
            if (each.getSelection().length == 0) {
                return util.Msg.alert(app, "항목을 모두 채워주세요.", null, null, "test", null);
            }
        }
//         else if (each.type == "textarea") {
//            if (each.length == 0) {
//                return util.Msg.alert(app, "항목을 모두 채워주세요.", null, null, "test", null);
//            }
//            
//        } 
        else if (each.type == "checkboxgroup") {
            
            if (each.getSelection().length == 0) {
                return util.Msg.alert(app, "항목을 모두 채워주세요.", null, null, "test", null);
            }
        }
    });
    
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


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    screenType = e.control._originWidth;
    // QUSTNB_MNG_NO
    var initValue = app.getHostProperty("initValue");
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("QUSTNB_MNG_NO", initValue["QUSTNB_MNG_NO"]);
    //	// 화면 구성시 필요한 데이터 조회
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            console.log("success")
            var dtl = app.lookup("dmQustnbMngInfo");
            util.Control.redraw(app, "grpSearchContents");
            doList();
        }
    });
    
}

/*
 * 데이터 받아 온 뒤 동적 화면 구성을 위한 함수.
 * 화면을 그려주기 위한 이벤트
 */
function drawGrpData() {
    var screenWidthValue = width < 700 ? 1 : 0;
    
    var dsList = app.lookup("dsList"); // 설문지문항정보
    var ds1 = app.lookup("ds1"); // 설문문항상세정보
    var ds2 = app.lookup("ds2"); // 영역설정정보
    console.log("~~~~~~~~~~~~~~~~~~~~~")
    console.log("dsList : ", dsList.getRowDataRanged())
    
    console.log("ds1 : ", ds1.getRowDataRanged())
    
    console.log("ds2 : ", ds2.getRowDataRanged())
    
    console.log("~~~~~~~~~~~~~~~~~~~~~")
    var linker = {};
    var grpCnt = 1;
    var contCnt = 1;
    var optCnt = 1;
    var rdbCnt = 1;
    var txtCnt = 1;
    var titleCnt = 1;
    
    app.supportMedia("all and (min-width: 1280px)", "default");
    app.supportMedia("all and (min-width: 700px) and (max-width: 1279px)", "tablet");
    app.supportMedia("all and (max-width: 699px)", "mobile");
    
    // Configure root container
    var container = app.lookup("grpData");
    
    // Layout
    if (screenType == "mobile" || screenType < 700) {
        var verticalLayout_1 = new cpr.controls.layouts.VerticalLayout();
        container.setLayout(verticalLayout_1);
        // 버티컬 안에 설문정보 넣기 11-09 1:31
        // 영역 스타트
        var group_mobile = new cpr.controls.Container("grpTest");
        group_mobile.style.setClasses(["form-box"]);
        
        // Layout
        var formLayout_mobile = new cpr.controls.layouts.FormLayout();
        
        formLayout_mobile.topMargin = "3px";
        formLayout_mobile.rightMargin = "0px";
        formLayout_mobile.bottomMargin = "3px";
        formLayout_mobile.leftMargin = "0px";
        formLayout_mobile.horizontalSpacing = "0px";
        formLayout_mobile.verticalSpacing = "0px";
        formLayout_mobile.horizontalSeparatorWidth = 1;
        formLayout_mobile.verticalSeparatorColor = "#ffffff"
        
        formLayout_mobile.setColumns(["1fr"]);
        formLayout_mobile.setUseColumnShade(0, true);
        formLayout_mobile.setColumnAutoSizing(0, true);
        
        var setArr = ["25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px"]
        formLayout_mobile.setRows(setArr);
        // autoSize
        group_mobile.setLayout(formLayout_mobile);
        
        (function(container) {
            var datamapObj = app.lookup("dmQustnbMngInfo").getDatas();
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "설문명";
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333",
                "background-color": "#F7F7F7"
            })
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 0,
                "rowSpan": 1,
                "height": "auto"
            });
            
            var output_a = new cpr.controls.InputBox()
            
            output_a.value = datamapObj.QUSTNB_NM;
            
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 1,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "설문 목적";
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333",
                "background-color": "#F7F7F7"
            })
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 2,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.InputBox()
            output_a.value = datamapObj.SRVY_PURPS_CN;
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 3,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "설문작성 안내";
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333",
                "background-color": "#F7F7F7"
            })
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 4,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.InputBox()
            output_a.value = datamapObj.SRVY_WRT_GUIDAN_CN;
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 5,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "설문 기간";
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333",
                "background-color": "#F7F7F7"
            })
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 6,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.InputBox()
            output_a.value = datamapObj.SRVY_BGNG_YMD + " ~ "+datamapObj.SRVY_END_YMD ;
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 7,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "설문 대상";
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333",
                "background-color": "#F7F7F7"
            })
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 8,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.InputBox()
            output_a.value = "";
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 9,
                "rowSpan": 1,
                "height": "auto"
            });
            
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "문항수";
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333",
                "background-color": "#F7F7F7"
            })
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 10,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.InputBox()
            output_a.value = datamapObj.QESITM_CNT;
            output_a.style.css({
                "font-size": "15px",
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 11,
                "rowSpan": 1,
                "height": "auto"
            });
        })(group_mobile);
        container.addChild(group_mobile, {
            "autoSize": "height",
            "width": "1380px",
            "height": "34px"
        });
    }
    
    /////////////////////////////////////////////////////////////////////////////////////
    var group_0 = new cpr.controls.Container("grpCont" + 0);
    // Layout
    var verticalLayout_0 = new cpr.controls.layouts.VerticalLayout();
    group_0.setLayout(verticalLayout_0);
    (function(container) {
        var output_check = new cpr.controls.Output("opt" + 3);
        output_check.value = "설문 문항";
        
        output_check.style.css({
            "font-size": "15px",
            "font-color": "#333333",
            "padding": "0px",
            "text-align": "left",
            "font-weight": "bold",
            
        })
        container.addChild(output_check, {
            "colIndex": 0,
            "rowIndex": 0,
            "rowSpan": 1,
            "height": "auto"
        });
    })(group_0);
    container.addChild(group_0, {
        "autoSize": "height",
        "width": "1380px",
        "height": "34px"
    });
    
    // UI Configuration
    var group_1 = new cpr.controls.Container("grp1" + grpCnt);

    group_1.style.setClasses(["form-box"]);
    group_1.style.css({
        "border-top-color": "#ffffff",
        "border-bottom-style": "none",
        "border-top-style": "none"
    });
    
    // Layout
    var formLayout_1 = new cpr.controls.layouts.FormLayout();
    formLayout_1.topMargin = "4px";
    formLayout_1.rightMargin = "0px";
    formLayout_1.bottomMargin = "4px";
    formLayout_1.leftMargin = "0px";
    formLayout_1.horizontalSpacing = "0px";
    formLayout_1.verticalSpacing = "8px";
    formLayout_1.horizontalSeparatorWidth = 1;
    formLayout_1.setColumns(["36px", "1fr", "1fr"]);
    formLayout_1.setColumnAutoSizing(0, true);
    formLayout_1.setRows(["25px"]);
    group_1.setLayout(formLayout_1);
    (function(container) {
        var output_1 = new cpr.controls.Output("opt" + optCnt);
        output_1.value = "다음 문항에 얼마나 동의하시는지 체크해 주세요.";
        output_1.style.setClasses(["label", "require"]);
        //        output_1.style.css({
        //                   "padding": "0px",
        //            "text-align": "left",
        //            "font-weight": "bold",
        //            "content": "*"
        //           
        //        })
        output_1.style.css({
            "padding": "0px",
        })
        container.addChild(output_1, {
            "colIndex": 0,
            "rowIndex": 0,
            "rowSpan": 1,
            "height": "auto"
        });
        var output_2 = new cpr.controls.Output("opt2");
        // output_2.value = "0:아니다, 1:가끔그렇다, 2:자주그렇다, 3:거의항상그렇다";
        output_2.value = "";
        container.addChild(output_2, {
            "colIndex": 2,
            "rowIndex": 0
        });
    })(group_1);
    container.addChild(group_1, {
        "autoSize": "height",
        "width": "1380px",
        "height": "34px"
    });
    
    // 영역 스타트
    var group_2 = new cpr.controls.Container("grpCont" + 2);
    // Layout
    var verticalLayout_2 = new cpr.controls.layouts.VerticalLayout();
    group_2.setLayout(verticalLayout_2);
    (function(container) {
        
        for (var i = 0; i < ds2.getRowCount(); i++) {
            var bgngNo = ds2.getRow(i).getValue("QUSTNB_BGNG_QESITM_NO"); // 영역 문항 시작 번호 
            var endNo = ds2.getRow(i).getValue("QUSTNB_END_QESITM_NO"); // 영역 문항 종료 번호
            
            var userDefinedControl_1 = new cpr.controls.Output("subtitle");
            
            userDefinedControl_1.value = ds2.getRow(i).getValue("QUSTNB_RELM_ESNTAL_NM");
            userDefinedControl_1.style.css({
                "padding": "0px",
                "text-align": "left",
                "font-weight": "bold",
            })
            container.addChild(userDefinedControl_1, {
                "autoSize": "none",
                "width": "1260px",
                "height": "auto"
            });
            var group_3 = linker.group_3 = new cpr.controls.Container("grp" + i);
    
            group_3.style.setClasses(["form-box"]);
            
            // Layout
            
            var formLayout_2 = new cpr.controls.layouts.FormLayout();
            
            formLayout_2.topMargin = "4px";
            formLayout_2.rightMargin = "5px";
            formLayout_2.bottomMargin = "4px";
            formLayout_2.leftMargin = "5px";
            formLayout_2.horizontalSpacing = "10px";
            formLayout_2.verticalSpacing = "8px";
            formLayout_2.horizontalSeparatorWidth = 1;
            
            formLayout_2.setColumns(["1fr"]);
            formLayout_2.setUseColumnShade(0, true);
            
            formLayout_2.setColumnAutoSizing(0, true);
            // autoSize
            
            var rowLength = endNo - bgngNo + 1;
            
            var arr = [];
            rowLength *= 2;
            for (var r = 0; r < rowLength; r++) {
                arr.push("25px");
            }
            formLayout_2.setRows(arr);
            for (var r = 0; r < arr.length; r++) {
                formLayout_2.setRowAutoSizing(r - 0, true);
            }
            
            group_3.setLayout(formLayout_2);
            
            (function(container) {
                var colNum = 0;
                var rowNum = 0;
                var qNumb = 1;
                for (var j = 0; j < dsList.getRowCount(); j++) {
                    
                    ///////////////////////////////////
                    var type = dsList.getRow(j).getValue("QESITM_TYPE_SE_CD");
                    
                    if ((bgngNo <= j) && (j <= endNo)) {
                        var qesitm_sqnce = dsList.getRow(j).getValue("QESITM_SQNCE");
                        var type = dsList.getRow(j).getValue("QESITM_TYPE_SE_CD");
                        var qesitmNum = j + 1;
                        var output_4 = new cpr.controls.Output("opt4" + qesitm_sqnce);
                        
                        // 항목
                        
                        output_4.value = qesitmNum +  ". " + dsList.getRow(j).getValue("QESITM_CN");;
                        output_4.style.setClasses(["label"]);
                        qNumb++;
                        container.addChild(output_4, {
                            "colIndex": colNum,
                            "rowIndex": rowNum
                        });
                        rowNum++;
                        
                        // 타입에 따른 변경
                        if (type == "01" || type == "03") {
                            
                            var radioButton_1 = new cpr.controls.RadioButton("rdb" + qesitm_sqnce);
                            controlIdList.push(radioButton_1);
                            radioButton_1.colCount = screenType < 700 || screenType == "mobile" ? 1 : 0;
                            (function(radioButton_1) {
                                for (var z = 0; z < ds1.getRowCount(); z++) {
                                    if (ds1.getRow(z).getValue("QESITM_MNG_NO") == dsList.getRow(j).getValue("QESITM_MNG_NO")) {
                                        radioButton_1.addItem(new cpr.controls.Item(ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_CN"), ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_SCORE")));
                                    }
                                } // 문항 상세에 대한 포문 종료 
                            })(radioButton_1);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce - 0);
                            radioButton_1.setBindContext(dataSetContext_4);
                            radioButton_1.bind('value').toDataColumn('QESITM_SINGL_RSPNS_VALUE');
                            radioButton_1.style.css({
                                "background-color": "white"
                            })
                            container.addChild(radioButton_1, {
                                "colIndex": colNum,
                                "width": "100px",
                                "height": "50px",
                                "left": "10px",
                                "top": "10px",
                                "margin": "5px",
                                "rowIndex": rowNum
                            });
                            
                        } else if (type == "02") {
                            var checkBoxGroup_1 = new cpr.controls.CheckBoxGroup("cbg" + qesitm_sqnce - 0);
                            controlIdList.push(checkBoxGroup_1);
                            (function(checkBoxGroup_1) {
                                for (var z = 0; z < ds1.getRowCount(); z++) {
                                    if (ds1.getRow(z).getValue("QESITM_MNG_NO") == dsList.getRow(j).getValue("QESITM_MNG_NO")) {
                                        checkBoxGroup_1.addItem(new cpr.controls.Item(ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_CN"), z));
                                    }
                                }
                            })(checkBoxGroup_1);
                            checkBoxGroup_1.colCount = screenType < 700 || screenType == "mobile" ? 1 : 0;
                            var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce - 0);
                            checkBoxGroup_1.setBindContext(dataSetContext_4);
                            checkBoxGroup_1.bind('value').toDataColumn('QESITM_COMPNO_RSPNS_VALUE');
                            container.addChild(checkBoxGroup_1, {
                                "colIndex": colNum,
                                "width": "100px",
                                "height": "50px",
                                "left": "10px",
                                "top": "10px",
                                "margin": "5px",
                                "rowIndex": rowNum
                            });
                            
                        } else if (type == "04") { // 주관식
                            var textArea_1 = new cpr.controls.TextArea("txa" + qesitm_sqnce);
                            controlIdList.push(textArea_1);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce - 0);
                            textArea_1.setBindContext(dataSetContext_4);
                            textArea_1.bind('value').toDataColumn('QESITM_RSPNS_CN');
                            container.addChild(textArea_1, {
                                "colIndex": colNum,
                                "width": "100px",
                                "height": "50px",
                                "left": "10px",
                                "top": "10px",
                                "margin": "5px",
                                "rowIndex": rowNum
                            });
                            
                        }
                        rowNum++;
                    }
                } // 문항에 대한 포문 종료
            })(group_3);
            container.addChild(group_3, {
                "autoSize": "height",
                "width": "1380px",
                "height": "112px"
            });
        } // 영역에 대한 포문 종료 
    })(group_2);
    container.addChild(group_2, {
        "autoSize": "height",
        "width": "1280px",
        "height": "147px"
    });
    
    //        console.log("getChidren : ",group_2.getChildren())
    //    console.log("group_2", test.getUserAttrNames());
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    app.close();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    var check = true;
    
    for (var i = 0; i < controlIdList.length; i++) {
        if (controlIdList[i].type == "radiobutton") {
            
            if (controlIdList[i].getSelection().length == 0) {
                util.Msg.alert(app, "항목을 모두 채워주세요.", null, null, "test", null);
                check = false;
                break;
            }
        }
        //         else if (controlIdList[i].type == "textarea") {
        //            if (controlIdList[i].length == 0) {
        //                util.Msg.alert(app, "항목을 모두 채워주세요.", null, null, "test", null);
        //                check = false;
        //                break;
        //                
        //            }
        //            
        //        } 
        else if (controlIdList[i].type == "checkboxgroup") {
            
            if (controlIdList[i].getSelection().length == 0) {
                util.Msg.alert(app, "항목을 모두 채워주세요.", null, null, "test", null);
                check = false;
                break;
            }
        }
        
    }
    if (check) {
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                var dtl = app.lookup("dmQustnbMngInfo");
                util.Control.redraw(app, "grpSearchContents");
                doList();
                util.Msg.alert(app, "저장되었습니다.", null, () => app.close(), null, null);
            }
        });
    }
}


/*
 * 루트 컨테이너에서 screen-change 이벤트 발생 시 호출.
 * 스크린 크기 변경 시 호출되는 이벤트.
 */
function onBodyScreenChange(e) {
    
    if (changeCheck) {
        app.lookup("grpData").removeAllChildren();
        screenType = e.screen.name
        drawGrpData();
    } else {
        changeCheck = true
    }
    
}


