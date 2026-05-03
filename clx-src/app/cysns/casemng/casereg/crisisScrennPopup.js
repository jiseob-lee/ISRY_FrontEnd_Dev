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
var controlIdList = [];
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 1번째설문목록
 * @param 
 */
function doOnLoad() {

    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO", dmSearch.getValue("QUSTNB_TMPT_MNG_NO1"));
    dmSearch.setValue("QUSTNB_MNG_NO", dmSearch.getValue("QUSTNB_MNG_NO1"));

    //설문지번호가 있으면 설문지 생성 해서 설문지 정보를 리턴, 설문지번호가 있으면 생성 없이 설문지 정보 리턴
    util.Submit.send(app, "subOnLoad1", function(pbSuccess){
        if(pbSuccess){
          var dtl = app.lookup("dmQustnbMngInfo");
          
//          util.Control.redraw(app, "grpSearchContents");
          
          doList();
        }
    });
}


/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
//				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
//				util.Msg.notify(app, "INF-M001");
			}
			
			drawGrpData1();
			
            var dsSrvyRisk = app.lookup("dsSrvyRisk");
            var dsList = app.lookup("dsList");
            for (var i = 0; i < dsSrvyRisk.getRowCount(); i++) {
                dsList.setValue(i, "QESITM_SINGL_RSPNS_VALUE", dsSrvyRisk.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
            }
			
            util.Control.redraw(app, "grpData1");
			
			doOnLoad2();
		}
	});
}


/**
 * 2번째설문목록
 * @param 
 */
function doOnLoad2() {

    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO", dmSearch.getValue("QUSTNB_TMPT_MNG_NO2"));
    dmSearch.setValue("QUSTNB_MNG_NO", dmSearch.getValue("QUSTNB_MNG_NO2"));

    //설문지번호가 있으면 설문지 생성 해서 설문지 정보를 리턴, 설문지번호가 있으면 생성 없이 설문지 정보 리턴
    util.Submit.send(app, "subOnLoad2", function(pbSuccess){
        if(pbSuccess){
          var dtl = app.lookup("dmQustnbMngInfo");
          
  //        util.Control.redraw(app, "grpData1");
          doList2();
        }
    });

}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList2(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subList2", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
//                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
            }
            
            drawGrpData2();
    //        util.Control.redraw(app, "grpData2");

            var dsSrvyCrisis = app.lookup("dsSrvyCrisis");
            var dsList2 = app.lookup("dsList2");
            for (var i = 0; i < dsSrvyCrisis.getRowCount(); i++) {
                dsList2.setValue(i, "QESITM_SINGL_RSPNS_VALUE", dsSrvyCrisis.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
            }

            radioButtonClick();
            
        }
    });
}


/**
 * 데이터 저장
 */
function doSave(){
    
    var dsList = app.lookup("dsList");
    for(var i = 0; i < dsList.getRowCount(); i++) {
        if(ValueUtil.isNull(dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"))){
          util.Msg.alert(app, "Part1. 위험요인 영역 " + (i+1) + "번 문항을 입력해주세요.");
          app.lookup("rdb" + (i).toString()).focus();
          return false;
        }
    }

    var dsList2 = app.lookup("dsList2");
    for(var i = 0; i < dsList2.getRowCount(); i++) {
        if(ValueUtil.isNull(dsList2.getValue(i, "QESITM_SINGL_RSPNS_VALUE"))){
          util.Msg.alert(app, "Part2. 위기 및 문제행동 영역 " + (i+1) + "번 문항을 입력해주세요.");
          app.lookup("rdb10" + (i).toString()).focus();
          return false;
        }
    }
	
	var rtnValue = {
        "dsList": app.lookup("dsList"),
        "dsSrvyRelm": app.lookup("dsSrvyRelm"),
        "dsList2": app.lookup("dsList2"),
        "dsSrvyRelm2": app.lookup("dsSrvyRelm2"),
        "dmList": app.lookup("dmList"),
        "dmList2": app.lookup("dmList2"),
        "rtnType" : "Save",
    };

    app.close(rtnValue);  //설문등록은 사례등록 저장에서 처리
}


/**
 * 학년에 따라 위기스크리닝 화면 setting
 * @param String psType
 */
function setDisplay(psType){
    
    if (psType == "1") {
        util.Control.setVisible(app, true,  ["grpRiskYoung"]);   //초등학교 4학년이하용 - 위험요인
        util.Control.setVisible(app, false,  ["grpRiskOld"]);    //초등학교 5학년이상용 - 위험요인
        util.Control.setVisible(app, true,  ["grpCrisisYoung"]); //초등학교 4학년이하용 - 위기요인
        util.Control.setVisible(app, false,  ["grpCrisisOld"]);  //초등학교 5학년이상용 - 위기요인
    } else {
        util.Control.setVisible(app, false,  ["grpRiskYoung"]);    
        util.Control.setVisible(app, true,  ["grpRiskOld"]);       
        util.Control.setVisible(app, false,  ["grpCrisisYoung"]);  
        util.Control.setVisible(app, true,  ["grpCrisisOld"]);     
    }    

}    


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	//설문지템플릿관리번호 - QUSTNB_TMPT_MNG_NO
	var initValue = app.getHostProperty("initValue");
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO1", initValue["QUSTNB_TMPT_MNG_NO1"]);
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO2", initValue["QUSTNB_TMPT_MNG_NO2"]);
    dmSearch.setValue("QUSTNB_MNG_NO1", initValue["QUSTNB_MNG_NO1"]);
    dmSearch.setValue("QUSTNB_MNG_NO2", initValue["QUSTNB_MNG_NO2"]);
    dmSearch.setValue("CASE_MNG_NO", initValue["CASE_MNG_NO"]);
    dmSearch.setValue("CASE_MNG_ODRNO", initValue["CASE_MNG_ODRNO"]);
    dmSearch.setValue("CRISIS_SCRENN_SE_CD", initValue["CRISIS_SCRENN_SE_CD"]);
    dmSearch.setValue("TMPT_YN", "N");

    app.lookup("dsSrvyRisk").build(initValue.dsSrvyRisk.getRowDataRanged());
    app.lookup("dsSrvyCrisis").build(initValue.dsSrvyCrisis.getRowDataRanged());
    
    setDisplay(initValue["CRISIS_SCRENN_SE_CD"]);

	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnLoad", function(pbSuccess){
		if(pbSuccess){
		  
          util.Control.redraw(app, "grpCont2");
          util.Control.redraw(app, "grpCont4");

		  doOnLoad();

		}
	});
	
}



/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlSave = e.control;
    
    doSave();
    
//    var rtnValue = {
//        "dsList": app.lookup("dsList"),
//        "dsSrvyRelm": app.lookup("dsSrvyRelm"),
//        "dsList2": app.lookup("dsList2"),
//        "dsSrvyRelm2": app.lookup("dsSrvyRelm2"),
//        "dmList": app.lookup("dmList"),
//        "dmList2": app.lookup("dmList2"),
//    };
//
//    app.close( rtnValue);
    
}


/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;

    var rtnValue = {
        "dsList": app.lookup("dsList"),
        "dsSrvyRelm": app.lookup("dsSrvyRelm"),
        "dsList2": app.lookup("dsList2"),
        "dsSrvyRelm2": app.lookup("dsSrvyRelm2"),
        "dmList": app.lookup("dmList"),
        "dmList2": app.lookup("dmList2"),
        "rtnType" : "Cancel",
    };

    app.close(rtnValue);
}


/*
 * 데이터 받아 온 뒤 동적 화면 구성을 위한 함수.
 * 화면을 그려주기 위한 이벤트
 */
function drawGrpData1() {
    var dsList = app.lookup("dsList"); // 설문지문항정보
    var ds1 = app.lookup("dsSrvyQesitm"); // 설문문항상세정보
    var ds2 = app.lookup("dsSrvyRelm"); // 영역설정정보
    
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
    var container = app.lookup("grpData1");
//    container.style.css({
//        "width" : "100%",
//        "height" : "100%"
//    });
    
    // Layout
    var verticalLayout_1 = new cpr.controls.layouts.VerticalLayout();
    container.setLayout(verticalLayout_1);
    
    // UI Configuration
    var group_1 = new cpr.controls.Container("grpQustnb1" + grpCnt);
    group_1.fieldLabel = "학생상세";
    group_1.style.setClasses(["form-box"]);
    group_1.style.css({
        "border-top-color" : "#ffffff",
        "border-bottom-style" : "none",
        "border-top-style" : "none"
    });
    // Layout
    var formLayout_1 = new cpr.controls.layouts.FormLayout();
    formLayout_1.topMargin = "4px";
    formLayout_1.rightMargin = "5px";
    formLayout_1.bottomMargin = "4px";
    formLayout_1.leftMargin = "5px";
    formLayout_1.horizontalSpacing = "10px";
    formLayout_1.verticalSpacing = "8px";
    formLayout_1.horizontalSeparatorWidth = 1;
    formLayout_1.setColumns(["36px", "1fr", "1fr"]);
    formLayout_1.setColumnAutoSizing(0, true);
    formLayout_1.setRows(["25px"]);
    group_1.setLayout(formLayout_1);
    (function(container){
        var output_1 = new cpr.controls.Output("opt11" + optCnt);
        output_1.value = "해당 설문에 맞는 답변을 클릭 하거나 오른쪽 입력란에 번호를 입력하세요. ex) 예(1), 아니오(2), 미확인(3)";
        output_1.style.setClasses(["label", "require"]);
        container.addChild(output_1, {
            "colIndex": 0,
            "rowIndex": 0,
            "colSpan": 3,
            "rowSpan": 1
        });
        var output_2 = new cpr.controls.Output("opt12");
       // output_2.value = "1:전혀아니다, 2:아니다, 3:약간아니다, 4:보통이다, 5:약간그렇다, 6:그렇다, 7:매우그렇다";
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
    var group_2 = new cpr.controls.Container("grpRelm1"+ contCnt);
    // Layout
    var verticalLayout_2 = new cpr.controls.layouts.VerticalLayout();
    group_2.setLayout(verticalLayout_2);
    (function(container){
        
        for (var i=0;i<ds2.getRowCount();i++) {
            var bgngNo = ds2.getRow(i).getValue("QUSTNB_BGNG_QESITM_NO"); // 영역 문항 시작 번호 
            var endNo = ds2.getRow(i).getValue("QUSTNB_END_QESITM_NO"); // 영역 문항 종료 번호
            var userDefinedControl_1 = linker.userDefinedControl_1 = new udc.com.comFormTitle("comFormTitle1" + titleCnt);
            userDefinedControl_1.title = ds2.getRow(i).getValue("QUSTNB_RELM_ESNTAL_NM");
            container.addChild(userDefinedControl_1, {
                "autoSize": "none",
                "width": "1260px",
                "height": "25px"
            });

            var group_3 = linker.group_3 = new cpr.controls.Container("grpQesItm1" + i);
            group_3.fieldLabel = "범불안장애";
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

            formLayout_2.setColumns(["36px", "1fr", "36px", "36px"]);
            formLayout_2.setUseColumnShade(0, true);
            formLayout_2.setColumnAutoSizing(0, true);
            formLayout_2.setUseColumnShade(1, true);
            formLayout_2.setColumnAutoSizing(1, true);
            formLayout_2.setUseColumnShade(2, false);
            formLayout_2.setColumnAutoSizing(2, true);
            formLayout_2.setUseColumnShade(3, false);
            formLayout_2.setColumnAutoSizing(3, false);
            
            // autoSize
            var rowLength = endNo - bgngNo;
            var arr = [];
            for (var r=0;r<=rowLength;r++){
                arr.push("25px");
            }
            formLayout_2.setRows(arr);
            for (var r=0;r<arr.length;r++) {
                formLayout_2.setRowAutoSizing(r-0, true);
            }
            group_3.setLayout(formLayout_2);
            (function(container){
                var colNum = 0;
                var rowNum = 0;
                for (var j=0;j<dsList.getRowCount();j++) { ///////////////////////////////////
                    var type = dsList.getRow(j).getValue("QESITM_TYPE_SE_CD");
                    if ((bgngNo <= j) && (j <= endNo)) {
//                        console.log("bgngNo", bgngNo);
//                        console.log("endNo", endNo);
//                        console.log("for문 상세 seq", j);
                        var qesitm_sqnce = dsList.getRow(j).getValue("QESITM_SQNCE");
                        var type = dsList.getRow(j).getValue("QESITM_TYPE_SE_CD");
                        var qesitmNum = j + 1;
                        var output_3 = new cpr.controls.Output("opt13" + qesitm_sqnce);
                        output_3.value = qesitmNum;
                        output_3.style.setClasses(["label"]);
                        container.addChild(output_3, {
                            "colIndex": colNum,
                            "rowIndex": rowNum
                        });
                        var output_4 = new cpr.controls.Output("opt14" + qesitm_sqnce);
                        output_4.value = dsList.getRow(j).getValue("QESITM_CN");;
                        container.addChild(output_4, {
                            "colIndex": colNum+1,
                            "rowIndex": rowNum
                        });
                        
                        // 타입에 따른 변경
                        if (type == "01" || type == "03") {
                            var radioButton_1 = new cpr.controls.RadioButton("rdb" + qesitm_sqnce);
                            radioButton_1.colCount = 0;
                            (function(radioButton_1){
                                for ( var z=0;z<ds1.getRowCount();z++) {
                                    if (ds1.getRow(z).getValue("QESITM_MNG_NO") == dsList.getRow(j).getValue("QESITM_MNG_NO")) {
                                        radioButton_1.addItem(new cpr.controls.Item(ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_CN"), ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_SCORE")));              
//                                        radioButton_1.addItem(new cpr.controls.Item("", ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_SCORE")));              
                                    }  
                                } // 문항 상세에 대한 포문 종료 
                            })(radioButton_1);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(dsList, qesitm_sqnce-0);
                            radioButton_1.setBindContext(dataSetContext_4);
                            radioButton_1.bind('value').toDataColumn('QESITM_SINGL_RSPNS_VALUE');
                            radioButton_1.addEventListener('click', radioButtonClick);

                            container.addChild(radioButton_1, {
                                "colIndex": colNum+2,
                                "width": "100px",
                                "height": "50px",
                                "left": "10px",
                                "top": "10px",
                                "margin": "5px",
                                "rowIndex": rowNum,
                            });

                            // 문항에 숫자키 입력 INPUT BOX 추가 
                            var inputBox_1 = new cpr.controls.InputBox("inp" + qesitm_sqnce);
                            inputBox_1.setBindContext(dataSetContext_4);
                            controlIdList.push(inputBox_1);                            
                            inputBox_1.bind('value').toDataColumn('QESITM_SINGL_RSPNS_VALUE');
                            inputBox_1.style.css({
                                "background-color": "white"
                            })
                            container.addChild(inputBox_1, {
                                "colIndex": colNum+3,
                                "width": "100px",
                                "height": "50px",
                                "left": "10px",
                                "top": "10px",
                                "margin": "5px",
                                "rowIndex": rowNum
                            });

                            // 숫자 키업 시 자동 점수 등록 및 포커스 이동
                            radioButton_1.addEventListener("keyup", onGrpDataKeyup);
                            radioButton_1.addEventListener("click", clickEvent); 
                            
                            // 문항에 숫자키 입력 INPUT BOX 추가 
                            inputBox_1.addEventListener("keyup", onGrpDataKeyup);                    
                            
                            if(beforeRadioCtrl){
                                beforeRadioCtrl.userData("nextRadioCtrl", radioButton_1);   
                            }
                            
                            beforeRadioCtrl = radioButton_1;
                            
                        } else if (type == "02") {
                            var checkBoxGroup_1 = new cpr.controls.CheckBoxGroup("cbg" + qesitm_sqnce-0);
                            (function(checkBoxGroup_1){
                                for(var z=0;z<ds1.getRowCount();z++) {
                                    if (ds1.getRow(z).getValue("QESITM_MNG_NO") == dsList.getRow(j).getValue("QESITM_MNG_NO")) {
                                        checkBoxGroup_1.addItem(new cpr.controls.Item(ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_CN"), z));
                                    }
                                }
                            })(checkBoxGroup_1);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(dsList, qesitm_sqnce-0);
                            checkBoxGroup_1.setBindContext(dataSetContext_4);
                            checkBoxGroup_1.bind('value').toDataColumn('QESITM_COMPNO_RSPNS_VALUE');
                            container.addChild(checkBoxGroup_1, {
                                "colIndex": colNum+2,
                                "rowIndex": rowNum
                            });
                        }else if (type == "04"){ // 주관식
                            var textArea_1 = new cpr.controls.TextArea("txa" + qesitm_sqnce);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(dsList, qesitm_sqnce-0);
                            textArea_1.setBindContext(dataSetContext_4);
                            textArea_1.bind('value').toDataColumn('QESITM_RSPNS_CN');
                            container.addChild(textArea_1, {
                                "colIndex": colNum+2,
                                "rowIndex": rowNum
                            });
                        }
                        rowNum ++;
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
 * 데이터 받아 온 뒤 동적 화면 구성을 위한 함수.
 * 화면을 그려주기 위한 이벤트
 */
function drawGrpData2() {
    var dsList = app.lookup("dsList2"); // 설문지문항정보
    var ds1 = app.lookup("dsSrvyQesitm2"); // 설문문항상세정보
    var ds2 = app.lookup("dsSrvyRelm2"); // 영역설정정보
    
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
    var container = app.lookup("grpData2");
//    container.style.css({
//        "width" : "100%",
//        "height" : "100%"
//    });
    
    // Layout
    var verticalLayout_1 = new cpr.controls.layouts.VerticalLayout();
    container.setLayout(verticalLayout_1);
    
    // UI Configuration
    var group_1 = new cpr.controls.Container("grpQustnb2" + grpCnt);
    group_1.fieldLabel = "학생상세";
    group_1.style.setClasses(["form-box"]);
    group_1.style.css({
        "border-top-color" : "#ffffff",
        "border-bottom-style" : "none",
        "border-top-style" : "none"
    });
    
    // 영역 스타트
    var group_2 = new cpr.controls.Container("grpRelm2"+ contCnt);
    // Layout
    var verticalLayout_2 = new cpr.controls.layouts.VerticalLayout();
    group_2.setLayout(verticalLayout_2);
    (function(container){
        
        for (var i=0;i<ds2.getRowCount();i++) {
            var bgngNo = ds2.getRow(i).getValue("QUSTNB_BGNG_QESITM_NO"); // 영역 문항 시작 번호 
            var endNo = ds2.getRow(i).getValue("QUSTNB_END_QESITM_NO"); // 영역 문항 종료 번호
            var userDefinedControl_1 = linker.userDefinedControl_1 = new udc.com.comFormTitle("comFormTitle2" + titleCnt);
            userDefinedControl_1.title = ds2.getRow(i).getValue("QUSTNB_RELM_ESNTAL_NM");
            container.addChild(userDefinedControl_1, {
                "autoSize": "none",
                "width": "1260px",
                "height": "25px"
            });

            var group_3 = linker.group_3 = new cpr.controls.Container("grpQesItm2" + i);
            group_3.fieldLabel = "범불안장애";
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
            
            formLayout_2.setColumns(["36px", "1fr", "36px", "36px"]);
            formLayout_2.setUseColumnShade(0, true);
            formLayout_2.setColumnAutoSizing(0, true);
            formLayout_2.setUseColumnShade(1, true);
            formLayout_2.setColumnAutoSizing(1, true);
            formLayout_2.setUseColumnShade(2, false);
            formLayout_2.setColumnAutoSizing(2, true);
            formLayout_2.setUseColumnShade(3, false);
            formLayout_2.setColumnAutoSizing(3, false);
            
            // autoSize
            var rowLength = endNo - bgngNo;
            var arr = [];
            for (var r=0;r<=rowLength;r++){
                arr.push("25px");
            }
            formLayout_2.setRows(arr);
            for (var r=0;r<arr.length;r++) {
                formLayout_2.setRowAutoSizing(r-0, true);
            }
            group_3.setLayout(formLayout_2);
            (function(container){
                var colNum = 0;
                var rowNum = 0;
                for (var j=0;j<dsList.getRowCount();j++) { ///////////////////////////////////
                    var type = dsList.getRow(j).getValue("QESITM_TYPE_SE_CD");
                    if ((bgngNo <= j) && (j <= endNo)) {
//                        console.log("bgngNo", bgngNo);
//                        console.log("endNo", endNo);
//                        console.log("for문 상세 seq", j);
                        var qesitm_sqnce = dsList.getRow(j).getValue("QESITM_SQNCE");
                        var type = dsList.getRow(j).getValue("QESITM_TYPE_SE_CD");
                        var qesitmNum = j + 1;
                        var output_3 = new cpr.controls.Output("opt113" + qesitm_sqnce);
                        output_3.value = qesitmNum;
                        output_3.style.setClasses(["label"]);
                        container.addChild(output_3, {
                            "colIndex": colNum,
                            "rowIndex": rowNum
                        });
                        var output_4 = new cpr.controls.Output("opt114" + qesitm_sqnce);
                        output_4.value = dsList.getRow(j).getValue("QESITM_CN");;
                        container.addChild(output_4, {
                            "colIndex": colNum+1,
                            "rowIndex": rowNum
                        });
                        
                        // 타입에 따른 변경
                        if (type == "01" || type == "03") {
                            var radioButton_1 = new cpr.controls.RadioButton("rdb10" + qesitm_sqnce);
                            radioButton_1.colCount = 0;
                            (function(radioButton_1){
                                for ( var z=0;z<ds1.getRowCount();z++) {
                                    if (ds1.getRow(z).getValue("QESITM_MNG_NO") == dsList.getRow(j).getValue("QESITM_MNG_NO")) {
                                        radioButton_1.addItem(new cpr.controls.Item(ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_CN"), ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_SCORE")));              
//                                        radioButton_1.addItem(new cpr.controls.Item("", ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_SCORE")));              
                                    }  
                                } // 문항 상세에 대한 포문 종료 
                            })(radioButton_1);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(dsList, qesitm_sqnce-0);
                            radioButton_1.setBindContext(dataSetContext_4);
                            radioButton_1.bind('value').toDataColumn('QESITM_SINGL_RSPNS_VALUE');
                            radioButton_1.addEventListener('click', radioButtonClick);

                            container.addChild(radioButton_1, {
                                "colIndex": colNum+2,
                                "width": "100px",
                                "height": "50px",
                                "left": "10px",
                                "top": "10px",
                                "margin": "5px",
                                "rowIndex": rowNum,
                            });

                            // 문항에 숫자키 입력 INPUT BOX 추가 
                            var inputBox_1 = new cpr.controls.InputBox("inp10" + qesitm_sqnce);
                            inputBox_1.setBindContext(dataSetContext_4);
                            controlIdList.push(inputBox_1);                            
                            inputBox_1.bind('value').toDataColumn('QESITM_SINGL_RSPNS_VALUE');
                            inputBox_1.style.css({
                                "background-color": "white"
                            })
                            container.addChild(inputBox_1, {
                                "colIndex": colNum+3,
                                "width": "100px",
                                "height": "50px",
                                "left": "10px",
                                "top": "10px",
                                "margin": "5px",
                                "rowIndex": rowNum
                            });

                            // 숫자 키업 시 자동 점수 등록 및 포커스 이동
                            radioButton_1.addEventListener("keyup", onGrpDataKeyup2); 
                            radioButton_1.addEventListener("click", clickEvent2); 
                            
                            // 문항에 숫자키 입력 INPUT BOX 추가 
                            inputBox_1.addEventListener("keyup", onGrpDataKeyup2);                    
                            
                            if(beforeRadioCtrl){
                                beforeRadioCtrl.userData("nextRadioCtrl", radioButton_1);   
                            }
                            
                            beforeRadioCtrl = radioButton_1;
                        } else if (type == "02") {
                            var checkBoxGroup_1 = new cpr.controls.CheckBoxGroup("cbg" + qesitm_sqnce-0);
                            (function(checkBoxGroup_1){
                                for(var z=0;z<ds1.getRowCount();z++) {
                                    if (ds1.getRow(z).getValue("QESITM_MNG_NO") == dsList.getRow(j).getValue("QESITM_MNG_NO")) {
                                        checkBoxGroup_1.addItem(new cpr.controls.Item(ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_CN"), z));
                                    }
                                }
                            })(checkBoxGroup_1);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(dsList, qesitm_sqnce-0);
                            checkBoxGroup_1.setBindContext(dataSetContext_4);
                            checkBoxGroup_1.bind('value').toDataColumn('QESITM_COMPNO_RSPNS_VALUE');
                            container.addChild(checkBoxGroup_1, {
                                "colIndex": colNum+2,
                                "rowIndex": rowNum
                            });
                        }else if (type == "04"){ // 주관식
                            var textArea_1 = new cpr.controls.TextArea("txa" + qesitm_sqnce);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(dsList, qesitm_sqnce-0);
                            textArea_1.setBindContext(dataSetContext_4);
                            textArea_1.bind('value').toDataColumn('QESITM_RSPNS_CN');
                            container.addChild(textArea_1, {
                                "colIndex": colNum+2,
                                "rowIndex": rowNum
                            });
                        }
                        rowNum ++;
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
 * "라디오 버튼 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */

function radioButtonClick(event) {
    var dmSearch = app.lookup("dmSearch");
    var crisisScrenn = dmSearch.getValue("CRISIS_SCRENN_SE_CD");

    if (crisisScrenn == "1") {
        riskFctrYoungResult();        //위험요인 계산 
        crisisFctrYoungResult(); //위기문제행동계산
    } else {
        riskFctrOldResult();        //위험요인 계산 
        crisisFctrOldResult(); //위기문제행동계산
    }
    
    crisisLastResult(); //최종결과
}

/*
 * 위험요인 계산-young 같이 사용 
*/

function riskFctrYoungResult() {
    var dmList = app.lookup("dmList");
    var dmList2 = app.lookup("dmList2");
    var dsList = app.lookup("dsList");
    
    var indvResult = ValueUtil.fixNumber(0);    //개인영역
    var houseResult = ValueUtil.fixNumber(0);   //가정영역
    var fridaResult = ValueUtil.fixNumber(0);   //또래 학교
    var riskSumResult = ValueUtil.fixNumber(0); //합계
    
    for (var i = 0; i < dsList.getRowCount(); i++) {
        var rspnsValue = dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
        
        if (rspnsValue != "1") {
            rspnsValue = "0";
        }
        
        if (i >= 0 && i < 7) {
            indvResult += ValueUtil.fixNumber(rspnsValue); //개인영역
        }
        
        if (i >= 7 && i < 13) {
            houseResult += ValueUtil.fixNumber(rspnsValue); //가정영역
        }
        
        if (i >= 13 && i < 19) {
            if (i == 18) console.log(rspnsValue);
            fridaResult += ValueUtil.fixNumber(rspnsValue);  //또래 학교
        }
        
        riskSumResult += ValueUtil.fixNumber(rspnsValue);  //합계       
    }
    
    var riskDgreeResult = "";
    
    if (riskSumResult < 5) {
        riskDgreeResult = "1";
    }

    if (riskSumResult >= 5 && riskSumResult <= 9) {
        riskDgreeResult = "2";
    }

    if (riskSumResult >= 10) {
        riskDgreeResult = "3";
    }
    
    dmList.setValue("01", indvResult); //개인영역
    dmList.setValue("02", houseResult); //가정영역
    dmList.setValue("03", fridaResult); //또래 학교
    dmList2.setValue("RISK_FCTR_SUM_SCORE", riskSumResult);        //위험요인합계점수
    dmList2.setValue("RISK_FCTR_DGREE_SE_CD", riskDgreeResult); //위험요인정도구분코드

    util.Control.redraw(app, "grpCont2");

}

/*
 * 위험요인 계산-old  
*/

function riskFctrOldResult() {
    var dmList = app.lookup("dmList");
    var dmList2 = app.lookup("dmList2");
    var dsList = app.lookup("dsList");
    
    var indvResult = ValueUtil.fixNumber(0); //개인영역
    var houseResult = ValueUtil.fixNumber(0); //가정영역
    var fridaResult = ValueUtil.fixNumber(0); //또래 학교
    var rgnResult = ValueUtil.fixNumber(0);   //지역사회
    var riskSumResult = ValueUtil.fixNumber(0); //합계
    
    for (var i = 0; i < dsList.getRowCount(); i++) {
        var rspnsValue = dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
        
        if (rspnsValue != "1") {
            rspnsValue = "0";
        }
        
        if (i >= 0 && i < 7) {
            indvResult += ValueUtil.fixNumber(rspnsValue); //개인영역
        }
        
        if (i >= 7 && i < 15) {
            houseResult += ValueUtil.fixNumber(rspnsValue); //가정영역
        }
        
        if (i >= 15 && i < 22) {
            fridaResult += ValueUtil.fixNumber(rspnsValue);  //또래 학교
        }

        if (i >= 22 && i < 25) {
            rgnResult += ValueUtil.fixNumber(rspnsValue);  //지역사회
        }
        
        riskSumResult += ValueUtil.fixNumber(rspnsValue);  //합계       
    }
    
    var riskDgreeResult = "";
    
    if (riskSumResult < 5) {
        riskDgreeResult = "1";
    }

    if (riskSumResult >= 5 && riskSumResult <= 9) {
        riskDgreeResult = "2";
    }

    if (riskSumResult >= 10) {
        riskDgreeResult = "3";
    }
    
    dmList.setValue("01", indvResult);  //개인영역
    dmList.setValue("02", houseResult); //가정영역
    dmList.setValue("03", fridaResult); //또래 학교
    dmList.setValue("04", rgnResult);   //지역사회 학교
    dmList2.setValue("RISK_FCTR_SUM_SCORE", riskSumResult);     //위험요인합계점수
    dmList2.setValue("RISK_FCTR_DGREE_SE_CD", riskDgreeResult); //위험요인정도구분코드

    util.Control.redraw(app, "grpCont2");

}


/*
 * 위기문제행동 계산 - young
*/

function crisisFctrYoungResult() {
    var dmList = app.lookup("dmList");
    var dmList2 = app.lookup("dmList2");
    var dsList = app.lookup("dsList2");
    
    var intnetResult = ValueUtil.fixNumber(0);       //인터넷중독
    var schlViolncResult = ValueUtil.fixNumber(0);   //학교폭력
    var housekViolncResult = ValueUtil.fixNumber(0); //가정폭력
    var chilIltrtResult = ValueUtil.fixNumber(0);    //아동학대
    var lvmResult = ValueUtil.fixNumber(0);          //가출
    var sucdeResult = ValueUtil.fixNumber(0);        //자살
    var crisisSumResult = ValueUtil.fixNumber(0);    //합계

    for (var i = 0; i < dsList.getRowCount(); i++) {
        
        var rspnsValue = dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
        
        if (rspnsValue != "1") {
            rspnsValue = "0";
        }
        
        if (i == 0 ) {
            intnetResult += ValueUtil.fixNumber(rspnsValue); //인터넷중독
        }
        
        if (i >= 1 && i < 5) {
            schlViolncResult += ValueUtil.fixNumber(rspnsValue); //학교폭력
        }
        
        if (i >= 5 && i < 7) {
            housekViolncResult += ValueUtil.fixNumber(rspnsValue); //가정폭력
        }

        if (i >= 7 && i < 11) {
            chilIltrtResult += ValueUtil.fixNumber(rspnsValue); //아동학대
        }
        
        if (i == 11) {
            lvmResult += ValueUtil.fixNumber(rspnsValue); //가출
        }

        if (i == 12) {
            sucdeResult += ValueUtil.fixNumber(rspnsValue); //자살
        }

        crisisSumResult += ValueUtil.fixNumber(rspnsValue); //합계       
    }
    
    var crisisDgreeResult = "";

    if (crisisSumResult > 0) {
       crisisDgreeResult = "3";  //고위험군         
    } else {
       crisisDgreeResult = "1";  //해당업음 
    }

    dmList.setValue("05", intnetResult); //인터넷
    dmList.setValue("07", schlViolncResult); //학교폭력
    dmList.setValue("08", housekViolncResult); //가정폭력
    dmList.setValue("09", chilIltrtResult);   //아동학대
    dmList.setValue("11", lvmResult);   ////가출
    dmList.setValue("13", sucdeResult);   //자살
    dmList2.setValue("CRISIS_PROBM_SUM_SCORE", crisisSumResult);        //위기요인합계점수
    dmList2.setValue("CRISIS_PROBM_DGREE_SE_CD", crisisDgreeResult); //위기요인정도구분코드

    util.Control.redraw(app, "grpCont4");
    
}

/*
 * 위기문제행동 계산 - old
*/

function crisisFctrOldResult() {
    
    var dmList = app.lookup("dmList");
    var dmList2 = app.lookup("dmList2");
    var dsList = app.lookup("dsList2");
    
    var intnetResult = ValueUtil.fixNumber(0);       //인터넷중독
    var schulwDResult = ValueUtil.fixNumber(0);      //학업중단
    var schlViolncResult = ValueUtil.fixNumber(0);   //학교폭력
    var housekViolncResult = ValueUtil.fixNumber(0); //가정폭력
    var chilIltrtResult = ValueUtil.fixNumber(0);    //아동학대
    var sxProbmResult = ValueUtil.fixNumber(0);      //성문제
    var lvmResult = ValueUtil.fixNumber(0);          //가출
    var drfstfResult = ValueUtil.fixNumber(0);          //약물사용
    var sucdeResult = ValueUtil.fixNumber(0);        //자살
    var crisisSumResult = ValueUtil.fixNumber(0);    //합계

    for (var i = 0; i < dsList.getRowCount(); i++) {
        
        var rspnsValue = dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
        
        if (rspnsValue != "1") {
            rspnsValue = "0";
        }
        
        if (i == 0 ) {
            intnetResult += ValueUtil.fixNumber(rspnsValue); //인터넷중독
        }

        if (i == 1 ) {
            schulwDResult += ValueUtil.fixNumber(rspnsValue); //학업중단
        }
        
        if (i >= 2 && i < 6) {
            schlViolncResult += ValueUtil.fixNumber(rspnsValue); //학교폭력
        }
        
        if (i >= 6 && i < 8) {
            housekViolncResult += ValueUtil.fixNumber(rspnsValue); //가정폭력
        }

        if (i >= 8 && i < 10) {
            chilIltrtResult += ValueUtil.fixNumber(rspnsValue); //아동학대
        }

        if (i >= 10 && i < 13) {
            sxProbmResult += ValueUtil.fixNumber(rspnsValue); //성문제
        }
        
        if (i == 13) {
            lvmResult += ValueUtil.fixNumber(rspnsValue); //가출
        }

        if (i == 14) {
            drfstfResult += ValueUtil.fixNumber(rspnsValue); //약물사용
        }

        if (i == 15) {
            sucdeResult += ValueUtil.fixNumber(rspnsValue); //자살
        }

        crisisSumResult += ValueUtil.fixNumber(rspnsValue); //합계       
    }
    
    var crisisDgreeResult = "";

    if (crisisSumResult > 0) {
       crisisDgreeResult = "3";  //고위험군         
    } else {
       crisisDgreeResult = "1";  //해당업음 
    }

    dmList.setValue("05", intnetResult);    //인터넷
    dmList.setValue("06", schulwDResult);   //학업중단
    dmList.setValue("07", schlViolncResult);  //학교폭력
    dmList.setValue("08", housekViolncResult); //가정폭력
    dmList.setValue("09", chilIltrtResult);   //아동학대
    dmList.setValue("10", sxProbmResult);   //성문제
    dmList.setValue("11", lvmResult);       //가출
    dmList.setValue("12", drfstfResult);    //약물사용
    dmList.setValue("13", sucdeResult);      //자살
    dmList2.setValue("CRISIS_PROBM_SUM_SCORE", crisisSumResult);     //위기요인합계점수
    dmList2.setValue("CRISIS_PROBM_DGREE_SE_CD", crisisDgreeResult); //위기요인정도구분코드

    util.Control.redraw(app, "grpCont4");
    
}


/*
 * 위험, 위기 요인 계산
*/
function crisisLastResult() {
    
    var dmList2 = app.lookup("dmList2");
    var cmbRiskDgreeResult = dmList2.getValue("RISK_FCTR_DGREE_SE_CD");
    var cmbCrisisDgreeResult = dmList2.getValue("CRISIS_PROBM_DGREE_SE_CD");

    if (!ValueUtil.isNull(cmbRiskDgreeResult) && !ValueUtil.isNull(cmbCrisisDgreeResult)) {
        if (cmbCrisisDgreeResult == "3") {
            dmList2.setValue("GNRLZ_CRISIS_DGREE_SE_CD", cmbCrisisDgreeResult); //고위험군
        } else {
            dmList2.setValue("GNRLZ_CRISIS_DGREE_SE_CD", cmbRiskDgreeResult);
        }
    } else {
            dmList2.setValue("GNRLZ_CRISIS_DGREE_SE_CD", ""); 
    }

    util.Control.redraw(app, "grpCont4");
    
}

/*
 * 그룹에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onGrpDataKeyup(e){
    /**@type cpr.controls.RadioButton*/
    var ctrl = e.control;

    // 문항에 숫자키 입력 INPUT BOX 추가 
    var inputId = "";
    if(ctrl.id.indexOf("inp") != -1){ // input 클릭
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
        
    for(var i = 0; i < ctrl.getItems().length; i++){
        var itemVal = ctrl.getItem(i).value;
        if(i == 0){
            minVal = itemVal;
            maxVal = itemVal;
        } else {
            if(minVal > itemVal){
                minVal = itemVal;
            }
            if(maxVal < itemVal){
                maxVal = itemVal
            }
        }
    }

    if(idx >= minVal && idx <= maxVal){
        ctrl.value = idx;
        app.lookup(inputId).value = idx;
        if(!nextCtrl) {
            radioButtonClick(e);
            return;
        }
        var nextInputId = "inp" + nextCtrl.id.replace("rdb", "");
        app.lookup(nextInputId).focus();
    } else {
        app.lookup(inputId).value = "";
        //util.Control.redraw(app, "grpData");
    }

    radioButtonClick(e);
    
}

/*
 * 라디오버튼에서 버튼 클릭 
 */
function clickEvent(){
    util.Control.redraw(app, "grpData1");
}

/*
 * 그룹에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onGrpDataKeyup2(e){
    /**@type cpr.controls.RadioButton*/
    var ctrl = e.control;
    
    // 문항에 숫자키 입력 INPUT BOX 추가 
    var inputId = "";
    if(ctrl.id.indexOf("inp10") != -1){ // input 클릭
        var rdbId = "rdb10" + ctrl.id.replace("inp10", "");
        inputId = ctrl.id;
        ctrl = app.lookup(rdbId);
    } else {
        inputId = "inp10" + ctrl.id.replace("rdb10", "");
    }
    
    var idx = (e.code).substr(-1);
    var radioItemCnt = ctrl.getItems().length;
    var minVal = 0; // 최저점
    var maxVal = 0; // 최고점
    var dmSearch = app.lookup("dmSearch");
    
    /**@type cpr.controls.RadioButton*/
    var nextCtrl = ctrl.userData("nextRadioCtrl");  
        
    for(var i = 0; i < ctrl.getItems().length; i++){
        var itemVal = ctrl.getItem(i).value;
        if(i == 0){
            minVal = itemVal;
            maxVal = itemVal;
        } else {
            if(minVal > itemVal){
                minVal = itemVal;
            }
            if(maxVal < itemVal){
                maxVal = itemVal
            }
        }
    }

    if(idx >= minVal && idx <= maxVal){
        ctrl.value = idx;
        app.lookup(inputId).value = idx;
        if(!nextCtrl) {
            radioButtonClick(e);
            return;
        }
        var nextInputId = "inp10" + nextCtrl.id.replace("rdb10", "");
        app.lookup(nextInputId).focus();
    } else {
        app.lookup(inputId).value = "";
        //util.Control.redraw(app, "grpData");
    }
    
    radioButtonClick(e);
}

/*
 * 라디오버튼에서 버튼 클릭 
 */
function clickEvent2(){
    util.Control.redraw(app, "grpData2");
}
