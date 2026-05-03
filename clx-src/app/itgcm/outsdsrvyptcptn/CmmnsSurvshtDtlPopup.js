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
var screenType = ""
var isSave = "";
var controlIdList = [];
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
    
    isSave = "";
    
    screenType = util.isAccessMobile() ? "mobile" : "pc"
    var dmSearch = app.lookup("dmSearch");
    
    // 접속 경로(PC:"", Mobile:M)
    var cntnCours = cpr.core.Platform.INSTANCE.getParameter("CNTN_COURS");
    
    var userId = cpr.core.Platform.INSTANCE.getParameter("USER_ID");
    var qustnbMngNo = cpr.core.Platform.INSTANCE.getParameter("QUSTNB_MNG_NO");
    var untTaskwkSeCd = cpr.core.Platform.INSTANCE.getParameter("UNT_TASKWK_SE_CD");
    var sxdcSeCd = cpr.core.Platform.INSTANCE.getParameter("SXDC_SE_CD");
    var mngrYn = cpr.core.Platform.INSTANCE.getParameter("MNGR_YN");
    
    util.Control.setVisible(app, false, ["btnSave"]);
    
    if (cntnCours == "" || cntnCours == null) {
        
        console.log("@@@@@@ pc");
        
        var initValue = app.getHostProperty("initValue");
        
        console.log("USER_ID = " + initValue["USER_ID"]);
        console.log("QUSTNB_MNG_NO = " + initValue["QUSTNB_MNG_NO"]);
        console.log("UNT_TASKWK_SE_CD = " + initValue["UNT_TASKWK_SE_CD"]);
        console.log("SXDC_SE_CD = " + initValue["SXDC_SE_CD"]);
        console.log("MNGR_YN = " + initValue["MNGR_YN"]);
        
        dmSearch.setValue("CNTN_COURS", ""); // 접속 경로(PC:"", Mobile:M)
        dmSearch.setValue("USER_ID", initValue["USER_ID"]);
        dmSearch.setValue("QUSTNB_MNG_NO", initValue["QUSTNB_MNG_NO"]);
        dmSearch.setValue("UNT_TASKWK_SE_CD", initValue["UNT_TASKWK_SE_CD"]);
        dmSearch.setValue("SXDC_SE_CD", initValue["SXDC_SE_CD"]);
        dmSearch.setValue("MNGR_YN", initValue["MNGR_YN"]); // 관리자여부(Y, N)
        
        dmSearch.setValue("QUSTNB_TMPT_MNG_NO", initValue["QUSTNB_TMPT_MNG_NO"]); // 설문지템플릿관리번호 - 설문지 템플릿 미리보기인 경우 넘어옴
        dmSearch.setValue("TMPT_YN", initValue["TMPT_YN"]); // 리스트 정보를 가져오는 서비스가 다른 분기처리용, 관리자 템플릿 미리보기 여부(템플릿 미리보기인 경우는 Y 넘어오고 아닌 경우는 빈값으로 넘어오는걸로 정의함. 안그러면 각 업무단에서 각자 셋팅해주지 않게 처리)
        dmSearch.setValue("PREVEW_YN", initValue["PREVEW_YN"]); // 미리보기 여부
        
        console.log("관리자여부" + initValue["MNGR_YN"]);
        console.log("설문지관리번호" + initValue["QUSTNB_MNG_NO"]);
        console.log("미리보기여부" + initValue["PREVEW_YN"]);
        console.log("템플릿여부" + initValue["TMPT_YN"]);
        console.log("설문지템플릿관리번호" + initValue["QUSTNB_TMPT_MNG_NO"]);
        
        
        if (dmSearch.getValue("MNGR_YN") == "N") {
            util.Control.setVisible(app, true, ["btnSave"]);
        } else {
            
            // 관리자 미리보기(템플릿, 템플릿 기준 생성 설문)
            if(initValue["PREVEW_YN"] == "Y"){
                
                util.Control.setVisible(app, false, ["btnSave"]);
                
            }else{
                
                // 실제발송된 각 업무단에서는 PREVEW_YN 이 빈값으로 넘어옴, 안그러면 각 업무단에서 각자 셋팅해주지 않게 처리
                // 생성된 설문지가 발송된 경우관리자인경우 만약 설문지타입이 보호자정성평가인 경우
                
                if (initValue["QUSTNB_TYPE"] == 2) {
                    util.Control.setVisible(app, true, ["btnSave"]);
                }
                if (initValue["UNT_TASKWK_SE_CD"] == "U08") {
                    if (initValue["QUSTNB_TMPT_MNG_NO"] == "TM2022100600028" //청소년설문지(추후)
                        ||
                        initValue["QUSTNB_TMPT_MNG_NO"] == "TM2022100600029" //보호자설문지(추후)
                        ||
                        initValue["QUSTNB_TMPT_MNG_NO"] == "TM2022100400001" ||
                        initValue["QUSTNB_TMPT_MNG_NO"] == "TM2022100400004" ||
                        initValue["QUSTNB_TMPT_MNG_NO"] == "TM2022100400005") {
                        util.Control.setVisible(app, true, ["btnSave"]);
                    }
                }
                
            }
            
            
            
        }
        
    } else {
        
        console.log("@@@@@@ mobile");
        console.log("CNTN_COURS = " + cntnCours);
        console.log("USER_ID = " + userId);
        console.log("QUSTNB_MNG_NO = " + qustnbMngNo);
        console.log("UNT_TASKWK_SE_CD = " + untTaskwkSeCd);
        console.log("SXDC_SE_CD = " + sxdcSeCd);
        console.log("MNGR_YN = " + mngrYn);
        
        dmSearch.setValue("CNTN_COURS", cntnCours); // 접속 경로(PC:"", Mobile:M)
        dmSearch.setValue("USER_ID", userId);
        dmSearch.setValue("QUSTNB_MNG_NO", qustnbMngNo);
        dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
        dmSearch.setValue("SXDC_SE_CD", sxdcSeCd);
        dmSearch.setValue("MNGR_YN", mngrYn); // 관리자여부(Y, N)
        
        if (dmSearch.getValue("MNGR_YN") == "N") {
            util.Control.setVisible(app, true, ["btnSave"]);
        }
    }
    
    util.Control.setVisible(app, true, ["btnClose"]);
    
    //  // 화면 구성시 필요한 데이터 조회
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            console.log("success")
            var dtl = app.lookup("dmQustnbMngInfo");
            util.Control.redraw(app, "grpSearch");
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
    
    var linker = {};
    var grpCnt = 1;
    var contCnt = 1;
    var optCnt = 1;
    var rdbCnt = 1;
    var txtCnt = 1;
    var titleCnt = 1;
    
    var beforeRadioCtrl = null;
    
    app.supportMedia("all and (min-width: 1280px)", "default");
    app.supportMedia("all and (min-width: 700px) and (max-width: 1279px)", "tablet");
    app.supportMedia("all and (max-width: 699px)", "mobile");
    
    // Configure root container
    var container = app.lookup("grpData");
    app.lookup("grpData").removeAllChildren();
    controlIdList = []
    // Layout
    if (screenType == "mobile" || screenType < 700) {
                
        var verticalLayout_1 = new cpr.controls.layouts.VerticalLayout();
        verticalLayout_1.spacing = 10;
        verticalLayout_1.topMargin = 10;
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
        
        formLayout_mobile.setColumns(["100px", "1fr"]);
        formLayout_mobile.setUseColumnShade(0, true);
        formLayout_mobile.setColumnAutoSizing(0, true);
        
        //var setArr = ["25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px", "25px"]
        var setArr = ["25px", "25px", "25px"];
        formLayout_mobile.setRows(setArr);
        // autoSize
        group_mobile.setLayout(formLayout_mobile);
        
        (function(container) {
            var datamapObj = app.lookup("dmQustnbMngInfo").getDatas();
            
            // 설문명 ----------------------------------------------
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "설문명";
            output_a.style.css({
                "font-color": "#333333",
                "font-weight": "500",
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
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 1,
                "rowIndex": 0,
                "rowSpan": 1,
                "height": "auto"
            });
            // 설문명 ----------------------------------------------
            
            // 설문 목적 ----------------------------------------------
            //            var output_a = new cpr.controls.Output("opt");
            //            output_a.value = "설문 목적";
            //            output_a.style.css({
            //                "font-size": "15px",
            //                "font-color": "#333333",
            //                "background-color": "#F7F7F7"
            //            })
            //            container.addChild(output_a, {
            //                "colIndex": 0,
            //                "rowIndex": 2,
            //                "rowSpan": 1,
            //                "height": "auto"
            //            });
            //            var output_a = new cpr.controls.InputBox()
            //            output_a.value = datamapObj.SRVY_PURPS_CN;
            //            output_a.style.css({
            //                "font-size": "15px",
            //                "font-color": "#333333"
            //            })
            //            output_a.readOnly = true;
            //            container.addChild(output_a, {
            //                "colIndex": 0,
            //                "rowIndex": 3,
            //                "rowSpan": 1,
            //                "height": "auto"
            //            });
            // 설문 목적 ----------------------------------------------
            
            // 설문작성 안내 ----------------------------------------------
            //            var output_a = new cpr.controls.Output("opt");
            //            output_a.value = "설문작성 안내";
            //            output_a.style.css({
            //                "font-size": "15px",
            //                "font-color": "#333333",
            //                "background-color": "#F7F7F7"
            //            })
            //            container.addChild(output_a, {
            //                "colIndex": 0,
            //                "rowIndex": 4,
            //                "rowSpan": 1,
            //                "height": "auto"
            //            });
            //            var output_a = new cpr.controls.InputBox()
            //            output_a.value = datamapObj.SRVY_WRT_GUIDAN_CN;
            //            output_a.style.css({
            //                "font-size": "15px",
            //                "font-color": "#333333"
            //            })
            //            output_a.readOnly = true;
            //            container.addChild(output_a, {
            //                "colIndex": 0,
            //                "rowIndex": 5,
            //                "rowSpan": 1,
            //                "height": "auto"
            //            });
            // 설문작성 안내 ----------------------------------------------
            
            // 설문 기간 ----------------------------------------------
            //            var output_a = new cpr.controls.Output("opt");
            //            output_a.value = "설문 기간";
            //            output_a.style.css({
            //                "font-size": "15px",
            //                "font-color": "#333333",
            //                "background-color": "#F7F7F7"
            //            })
            //            container.addChild(output_a, {
            //                "colIndex": 0,
            //                "rowIndex": 6,
            //                "rowSpan": 1,
            //                "height": "auto"
            //            });
            //            var output_a = new cpr.controls.InputBox()
            //            output_a.value = datamapObj.SRVY_BGNG_YMD;
            //            output_a.style.css({
            //                "font-size": "15px",
            //                "font-color": "#333333"
            //            })
            //            output_a.readOnly = true;
            //            container.addChild(output_a, {
            //                "colIndex": 0,
            //                "rowIndex": 7,
            //                "rowSpan": 1,
            //                "height": "auto"
            //            });
            // 설문 기간 ----------------------------------------------
            
            // 설문 대상 ----------------------------------------------
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "설문 대상";
            output_a.style.css({
                "font-color": "#333333",
                "font-weight": "500",
                "background-color": "#F7F7F7"
            })
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 1,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.InputBox()
            output_a.value = datamapObj.SRVY_RSPDNT_NM;;
            output_a.style.css({
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 1,
                "rowIndex": 1,
                "rowSpan": 1,
                "height": "auto"
            });
            // 설문 대상 ----------------------------------------------
            
            // 문항수 ----------------------------------------------
            var output_a = new cpr.controls.Output("opt");
            output_a.value = "문항수";
            output_a.style.css({
                "font-color": "#333333",
                "font-weight": "500",
                "background-color": "#F7F7F7"
            })
            container.addChild(output_a, {
                "colIndex": 0,
                "rowIndex": 2,
                "rowSpan": 1,
                "height": "auto"
            });
            var output_a = new cpr.controls.InputBox()
            output_a.value = datamapObj.QESITM_CNT;
            output_a.style.css({
                "font-color": "#333333"
            })
            output_a.readOnly = true;
            container.addChild(output_a, {
                "colIndex": 1,
                "rowIndex": 2,
                "rowSpan": 1,
                "height": "auto"
            });
            // 문항수 ----------------------------------------------
            
        })(group_mobile);
        container.addChild(group_mobile, {
            "autoSize": "height",
            "width": "1380px",
            "height": "34px"
        });
        
        /////////////////////////////////////////////////////////////////////////////////////
        var group_0 = new cpr.controls.Container("grpCont" + contCnt);
        // Layout
        var verticalLayout_0 = new cpr.controls.layouts.VerticalLayout();
        verticalLayout_0.topMargin = 10;
        group_0.setLayout(verticalLayout_0);
        (function(container) {
            var output_check = new cpr.controls.Output("opt" + 3);
            output_check.value = "설문 문항";
            
            output_check.style.css({
                "font-color": "#333333",
                "padding": "0px",
                "text-align": "left",
                "font-weight": "bold",
                
            })
            container.addChild(output_check, {
                "autoSize": "height",
                "width": "1380px",
                "height": "34px"
            });
            
            var output_1 = new cpr.controls.Output("opt" + optCnt);
            output_1.value = "다음 문항에 얼마나 동의하시는지 체크해 주세요.";
            output_1.style.setClasses(["label", "require"]);
            output_1.style.css({
                "padding": "0px",
            })
            container.addChild(output_1, {
                "autoSize": "height",
                "width": "1380px",
                "height": "34px"
            });
            
        })(group_0);
        container.addChild(group_0, {
            "autoSize": "height",
            "width": "1380px",
            "height": "60px"
        });
        
    } else {
        
       var group_0 = new cpr.controls.Container("grpCont" + contCnt);
        // Layout
        var verticalLayout_0 = new cpr.controls.layouts.VerticalLayout();
        verticalLayout_0.spacing = 10;
        verticalLayout_0.topMargin = 10;
        group_0.setLayout(verticalLayout_0);
        (function(container) {
            var output_check = new cpr.controls.Output("opt" + 3);
            output_check.value = "설문 문항";
            
            output_check.style.css({
                "font-color": "#333333",
                "padding": "0px",
                "text-align": "left",
                "font-weight": "bold",
                
            })
            container.addChild(output_check, {
                "autoSize": "height",
                "width": "1380px",
                "height": "34px"
            });
            
            var output_1 = new cpr.controls.Output("opt" + optCnt);
            output_1.value = "다음 문항에 얼마나 동의하시는지 체크해 주세요.";
            output_1.style.setClasses(["label", "require"]);
            output_1.style.css({
                "padding": "0px",
            })
            container.addChild(output_1, {
                "autoSize": "height",
                "width": "1380px",
                "height": "34px"
            });
            
        })(group_0);
        container.addChild(group_0, {
            "autoSize": "height",
            "width": "1380px",
            "height": "60px"
        });
    }
    
    // 영역 스타트
    var group_2 = new cpr.controls.Container("grpCont" + contCnt);
    // Layout
    var verticalLayout_2 = new cpr.controls.layouts.VerticalLayout();
    verticalLayout_2.spacing = 10;
    verticalLayout_2.topMargin = 10;
    group_2.setLayout(verticalLayout_2);
    (function(container) {
        
        for (var i = 0; i < ds2.getRowCount(); i++) {
            console.log("### GRDNG_CRTR_SE_CD", ds2.getRow(i).getValue("GRDNG_CRTR_SE_CD"));
            console.log("MNGR_MNG_PRVSON_YN", ds2.getRow(i).getValue("MNGR_MNG_PRVSON_YN"));
            if ("N" == app.lookup("dmSearch").getValue("MNGR_YN") && ds2.getRow(i).getValue("MNGR_MNG_PRVSON_YN") != app.lookup("dmSearch").getValue("MNGR_YN")) {
                continue;
            }
            
            var bgngNo = ds2.getRow(i).getValue("QUSTNB_BGNG_QESITM_NO"); // 영역 문항 시작 번호 
            var endNo = ds2.getRow(i).getValue("QUSTNB_END_QESITM_NO"); // 영역 문항 종료 번호
            
            var userDefinedControl_1 = new cpr.controls.Output("subtitle");
            
            userDefinedControl_1.value = (i + 1) + ". " + ds2.getRow(i).getValue("QUSTNB_RELM_ESNTAL_NM");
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
            
            
            // 영역타이틀 visible 처리
            if("N" == app.lookup("dmSearch").getValue("MNGR_YN")){
                
                // 사용자가 오픈
                if(ds2.getRow(i).getValue("USER_SRVY_RELM_INDCT_YN") == "N"){
                    userDefinedControl_1.visible = false;
                }else if(ds2.getRow(i).getValue("USER_SRVY_RELM_INDCT_YN") == "Y"){
                    userDefinedControl_1.visible = true;
                }
                
            }else if("Y" == app.lookup("dmSearch").getValue("MNGR_YN")){
                
                // 관리자가 오픈
                if(ds2.getRow(i).getValue("MNGR_SRVY_RELM_INDCT_YN") == "N"){
                    userDefinedControl_1.visible = false;
                }else if(ds2.getRow(i).getValue("MNGR_SRVY_RELM_INDCT_YN") == "Y"){
                    userDefinedControl_1.visible = true;
                }
                
            }
            
            
            
            
            var group_3 = linker.group_3 = new cpr.controls.Container("grp" + i);
            //group_3.fieldLabel = "범불안장애";
            group_3.fieldLabel = ds2.getRow(i).getValue("QUSTNB_RELM_ESNTAL_NM");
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
            
            // 문항에 숫자키 입력 INPUT BOX 추가 
            formLayout_2.setColumns(["1fr", "40px"]);
            formLayout_2.setUseColumnShade(0, true);
            formLayout_2.setColumnAutoSizing(0, true);
            formLayout_2.setUseColumnShade(1, true);
            formLayout_2.setColumnAutoSizing(1, false);
            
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
                        //                        console.log("bgngNo", bgngNo);
                        //                        console.log("endNo", endNo);
                        //                        console.log("for문 상세 seq", j);
                        var qesitm_sqnce = dsList.getRow(j).getValue("QESITM_SQNCE");
                        
                        var type = dsList.getRow(j).getValue("QESITM_TYPE_SE_CD");
                        
                        var qesitmNum = j + 1;
                        //                        var output_3 = new cpr.controls.Output("opt3" + qesitm_sqnce);
                        //                        output_3.value = qesitmNum;
                        //                        output_3.style.setClasses(["label"]);
                        //                        container.addChild(output_3, {
                        //                            "colIndex": colNum,
                        //                            
                        //                            "rowIndex": rowNum
                        //                            
                        //                        });
                        
                        var output_4 = new cpr.controls.Output("opt4" + qesitm_sqnce);
                        
                        // 항목
                        
                        output_4.value = qesitmNum + ". " + dsList.getRow(j).getValue("QESITM_CN");
                        qNumb++;
                        container.addChild(output_4, {
                            "colIndex": colNum,
                            "rowIndex": rowNum,
                        });
                        
                        //                        console.log(" row  QESITM_CN   ", rowNum);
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
                            
                            // 문항에 숫자키 입력 INPUT BOX 추가 
                            var inputBox_1 = new cpr.controls.InputBox("inp" + qesitm_sqnce);
                            inputBox_1.enabled = false;
                            inputBox_1.setBindContext(dataSetContext_4);
                            controlIdList.push(inputBox_1);
                            inputBox_1.bind('value').toDataColumn('QESITM_SINGL_RSPNS_VALUE');
                            inputBox_1.style.css({
                                "background-color": "white"
                            })
                            container.addChild(inputBox_1, {
                                "colIndex": colNum + 1,
                                "width": "100px",
                                "height": "50px",
                                "left": "10px",
                                "top": "10px",
                                "margin": "5px",
                                "rowIndex": rowNum
                            });
                            
                            // 숫자 키업 시 자동 점수 등록 및 포커스 이동
                            radioButton_1.addEventListener("keyup", onGrpDataKeyup);
                            
                            // 라디오 버튼 클릭시 redrow > input box 값 셋팅
                            radioButton_1.addEventListener("click", clickEvent);
                            
                            // 문항에 숫자키 입력 INPUT BOX 추가 
                            inputBox_1.addEventListener("keyup", onGrpDataKeyup);
                            
                            if (beforeRadioCtrl) {
                                beforeRadioCtrl.userData("nextRadioCtrl", radioButton_1);
                            }
                            
                            beforeRadioCtrl = radioButton_1;
                            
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
                            var textArea_1 = new udc.cmn.cmnAutoHeightTextArea("txa" + qesitm_sqnce);
                            controlIdList.push(textArea_1);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce - 0);
                            textArea_1.setBindContext(dataSetContext_4);
                            textArea_1.bind('value').toDataColumn('QESITM_RSPNS_CN');
                            textArea_1.maxLength = 500;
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
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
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
                controlIdList[i].focus();
                util.Msg.alert(app, "설문 항목을 모두 채워주세요.", null, null, "설문지", null);
                check = false;
                break;
            }
        } else if (controlIdList[i].type == "checkboxgroup") {
            
            if (controlIdList[i].getSelection().length == 0) {
                controlIdList[i].focus();
                util.Msg.alert(app, "설문 항목을 모두 채워주세요.", null, null, "설문지", null);
                check = false;
                break;
            }
        }
        
    }
    
    if (check) {
        util.Msg.confirm(app, "설문을 제출 하시겠습니까?", null, function() {
            util.Submit.send(app, "subSave", function(pbSuccess) {
                if (pbSuccess) {
                    isSave = "save";
                    util.Msg.alert(app, "저장되었습니다.");
                    var dtl = app.lookup("dmQustnbMngInfo");
                    
                    util.Control.redraw(app, "grpSearch");
                    doList();
                }
            });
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

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick2(e) {
    var btnClose = e.control;
    app.close(isSave);
    
}

/*
 * 그룹에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onGrpDataKeyup(e) {
    /**@type cpr.controls.RadioButton*/
    var ctrl = e.control;
    
    // 문항에 숫자키 입력 INPUT BOX 추가 
    var inputId = "";
    if (ctrl.id.indexOf("inp") != -1) { // input 클릭
        var rdbId = "rdb" + ctrl.id.replace("inp", "");
        inputId = ctrl.id;
        ctrl = app.lookup(rdbId);
    } else {
        inputId = "inp" + ctrl.id.replace("rdb", "");
    }
    
    var idx = (e.code).substr(-1);
    var radioItemCnt = ctrl.getItems().length;
    var minVal = 0; // 최저점
    var maxVal = 0; // 최고점
    var dmSearch = app.lookup("dmSearch");
    
    /**@type cpr.controls.RadioButton*/
    var nextCtrl = ctrl.userData("nextRadioCtrl");
    
    if (dmSearch.getValue("MNGR_YN") == "Y") {
        for (var i = 0; i < ctrl.getItems().length; i++) {
            var itemVal = ctrl.getItem(i).value;
            if (i == 0) {
                minVal = itemVal;
                maxVal = itemVal;
            } else {
                if (minVal > itemVal) {
                    minVal = itemVal;
                }
                if (maxVal < itemVal) {
                    maxVal = itemVal
                }
            }
        }
        if (idx >= minVal && idx <= maxVal) {
            ctrl.value = idx;
            app.lookup(inputId).value = idx;
            if (!nextCtrl) return;
            var nextInputId = "inp" + nextCtrl.id.replace("rdb", "");
            //app.lookup(nextInputId).focus();
            nextCtrl.focus();
        } else {
            app.lookup(inputId).value = "";
            //util.Control.redraw(app, "grpData");
        }
    } else {
        
        if (idx > 0 && idx <= radioItemCnt) {
            ctrl.selectItem(idx - 1);
            nextCtrl.focus();
        }
        
    }
    
}

function clickEvent(){
    util.Control.redraw(app, "grpData");
}