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
 * 공통코드 가져오기
 * @param
 */
function doOnload2(){

    //조회 서브미션 호출
    util.Submit.send(app, "subOnload2", function(pbSuccess){
        if(pbSuccess) {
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
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
			
			drawGrpData();
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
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
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// QUSTNB_MNG_NO
	var initValue = app.getHostProperty("initValue");
    var dmSearch = app.lookup("dmSearch");
    var cmbGradeSe = app.lookup("cmbGradeSe");
    cmbGradeSe.value = "";
    
    dmSearch.setValue("QUSTNB_MNG_NO" ,initValue["QUSTNB_MNG_NO"]);
//	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		  var dtl = app.lookup("dmQustnbMngInfo");
		  
		  util.Control.redraw(app, "grpSearchContents");
		  doOnload2();
		}
	});
	
}

/*
 * 데이터 받아 온 뒤 동적 화면 구성을 위한 함수.
 * 화면을 그려주기 위한 이벤트
 */
function drawGrpData() {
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
//    container.style.css({
//        "width" : "100%",
//        "height" : "100%"
//    });
    
    // Layout
    var verticalLayout_1 = new cpr.controls.layouts.VerticalLayout();
    container.setLayout(verticalLayout_1);
    
    // UI Configuration
    var group_1 = new cpr.controls.Container("grpCont1" + grpCnt);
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
        var output_1 = new cpr.controls.Output("opt" + optCnt);
        output_1.value = "해당 설문에 맞는 답변을 클릭 하거나 오른쪽 입력란에 번호를 입력하세요.";
        output_1.style.setClasses(["label", "require"]);
        container.addChild(output_1, {
            "colIndex": 0,
            "rowIndex": 0,
            "colSpan": 3,
            "rowSpan": 1
        });
        var output_2 = new cpr.controls.Output("opt2");
        output_2.value = "1:전혀 그렇지 않다, 2:그렇지 않다, 3:그렇다, 4:매우 그렇다";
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
    var group_2 = new cpr.controls.Container("grpCont"+ contCnt);
    // Layout
    var verticalLayout_2 = new cpr.controls.layouts.VerticalLayout();
    group_2.setLayout(verticalLayout_2);
    (function(container){
        
        for (var i=0;i<ds2.getRowCount();i++) {
            var bgngNo = ds2.getRow(i).getValue("QUSTNB_BGNG_QESITM_NO"); // 영역 문항 시작 번호 
            var endNo = ds2.getRow(i).getValue("QUSTNB_END_QESITM_NO"); // 영역 문항 종료 번호
            var userDefinedControl_1 = linker.userDefinedControl_1 = new udc.com.comFormTitle("comFormTitle" + titleCnt);
            userDefinedControl_1.title = ds2.getRow(i).getValue("QUSTNB_RELM_ESNTAL_NM");
            container.addChild(userDefinedControl_1, {
                "autoSize": "none",
                "width": "1260px",
                "height": "25px"
            });
            var group_3 = linker.group_3 = new cpr.controls.Container("grp" + i);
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
            
            // 문항에 숫자키 입력 INPUT BOX 추가 
            formLayout_2.setColumns(["36px", "1fr", "1fr", "36px"]);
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
                        var output_3 = new cpr.controls.Output("opt3" + qesitm_sqnce);
                        output_3.value = qesitmNum;
                        output_3.style.setClasses(["label"]);
                        container.addChild(output_3, {
                            "colIndex": colNum,
                            "rowIndex": rowNum
                        });
                        var output_4 = new cpr.controls.Output("opt4" + qesitm_sqnce);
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
                                    }  
                                } // 문항 상세에 대한 포문 종료 
                            })(radioButton_1);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce-0);
                            radioButton_1.setBindContext(dataSetContext_4);
                            radioButton_1.bind('value').toDataColumn('QESITM_SINGL_RSPNS_VALUE');
                    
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
                            var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce-0);
                            checkBoxGroup_1.setBindContext(dataSetContext_4);
                            checkBoxGroup_1.bind('value').toDataColumn('QESITM_COMPNO_RSPNS_VALUE');
                            container.addChild(checkBoxGroup_1, {
                                "colIndex": colNum+2,
                                "rowIndex": rowNum
                            });
                        }else if (type == "04"){ // 주관식
                            var textArea_1 = new cpr.controls.TextArea("txa" + qesitm_sqnce);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce-0);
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
 * "인터넷중독결과확인" 버튼(btnIntnetResult)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIntnetResultClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnIntnetResult = e.control;
    
    var totScore = ValueUtil.fixNumber(0);
    var tot1Fctr = ValueUtil.fixNumber(0);
    var tot3Fctr = ValueUtil.fixNumber(0);
    var tot4Fctr = ValueUtil.fixNumber(0);
    var isScore = false;  //결과 여부
    
    if (ValueUtil.isNull(app.lookup("cmbGradeSe").value)){
          util.Msg.alert(app, "학년 구분을 선택해주세요.");
          return false;
    }

    var dsList = app.lookup("dsList"); // 설문지문항정보
    
    for(var i = 0; i < dsList.getRowCount() - 16; i++) {
        if(ValueUtil.isNull(dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"))){
          util.Msg.alert(app, "인터넷중독 진단 " + (i+1) + "번 문항을 입력해주세요.");
          app.lookup("rdb" + (i).toString()).focus();
          return false;
        }

        totScore += ValueUtil.fixNumber(dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
    }

    //1요인 : 1, 5, 9, 12, 15번  합계
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(0, "QESITM_SINGL_RSPNS_VALUE"));  
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(4, "QESITM_SINGL_RSPNS_VALUE"));  
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(8, "QESITM_SINGL_RSPNS_VALUE"));  
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(11, "QESITM_SINGL_RSPNS_VALUE"));  
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(14, "QESITM_SINGL_RSPNS_VALUE"));
    
    //3요인 : 3, 7, 10, 13번  합계
    tot3Fctr += ValueUtil.fixNumber(dsList.getValue(2, "QESITM_SINGL_RSPNS_VALUE"));
    tot3Fctr += ValueUtil.fixNumber(dsList.getValue(6, "QESITM_SINGL_RSPNS_VALUE"));
    tot3Fctr += ValueUtil.fixNumber(dsList.getValue(9, "QESITM_SINGL_RSPNS_VALUE"));
    tot3Fctr += ValueUtil.fixNumber(dsList.getValue(12, "QESITM_SINGL_RSPNS_VALUE"));

    //4요인 : 4, 8, 11, 14번  합계
    tot4Fctr += ValueUtil.fixNumber(dsList.getValue(3, "QESITM_SINGL_RSPNS_VALUE"));
    tot4Fctr += ValueUtil.fixNumber(dsList.getValue(7, "QESITM_SINGL_RSPNS_VALUE"));
    tot4Fctr += ValueUtil.fixNumber(dsList.getValue(10, "QESITM_SINGL_RSPNS_VALUE"));
    tot4Fctr += ValueUtil.fixNumber(dsList.getValue(14, "QESITM_SINGL_RSPNS_VALUE"));
    
    var optIntnetTot = app.lookup("optIntnetTot");
    var optIntnet1FctrScore = app.lookup("optIntnet1FctrScore");
    var optIntnet3FctrScore = app.lookup("optIntnet3FctrScore");
    var optIntnet4FctrScore = app.lookup("optIntnet4FctrScore");
    var cmbIntnetResult = app.lookup("cmbIntnetResult");
    var cmbGradeSe = app.lookup("cmbGradeSe");
    
    optIntnetTot.value = totScore;
    optIntnet1FctrScore.value = tot1Fctr;
    optIntnet3FctrScore.value = tot3Fctr;
    optIntnet4FctrScore.value = tot4Fctr;
    
    if (cmbGradeSe == "1") {  //초등
        //고위험 사용자군
        if (!isScore && totScore >= 42 ) {
            cmbIntnetResult.value = "1";
            isScore = true;
        }
    
        if (!isScore && tot1Fctr >= 14 &&  tot3Fctr >= 13 && tot4Fctr >= 13) {
            cmbIntnetResult.value = "1";
            isScore = true;
        }
        
        //잠재적 위험 사용자군
        if (!isScore && totScore >= 39 &&  totScore <= 41) {
            cmbIntnetResult.value = "2";
            isScore = true;
        }
        
        if (!isScore && tot1Fctr >= 13 || tot3Fctr >= 12 || tot4Fctr >= 12) {
            cmbIntnetResult.value = "2";
            isScore = true;
        }
        
        //일반 사용자군
        if (totScore <= 38 && tot1Fctr <= 12 &&  tot3Fctr <= 11 && tot4Fctr <= 11) {
            cmbIntnetResult.value = "3";
        }
        
    } else {
        //고위험 사용자군
        if (!isScore && totScore >= 44 ) {
            cmbIntnetResult.value = "1";
            isScore = true;
        }
    
        if (!isScore && tot1Fctr >= 15 &&  tot3Fctr >= 13 && tot4Fctr >= 14) {
            cmbIntnetResult.value = "1";
            isScore = true;
        }
        
        //잠재적 위험 사용자군
        if (!isScore && totScore >= 41 &&  totScore <= 43) {
            cmbIntnetResult.value = "2";
            isScore = true;
        }
        
        if (!isScore && tot1Fctr >= 14 || tot3Fctr >= 12 && tot4Fctr >= 12) {
            cmbIntnetResult.value = "2";
            isScore = true;
        }
        
        //일반 사용자군
        if (totScore <= 40 && tot1Fctr <= 13 &&  tot3Fctr <= 11 && tot4Fctr <= 11) {
            cmbIntnetResult.value = "3";
        }
        
    }
        
}


/*
 * "스마트폰중독결과확인" 버튼(btnSmrtpResult)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSmrtpResultClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSmrtpResult = e.control;

    var totScore = ValueUtil.fixNumber(0);
    var tot1Fctr = ValueUtil.fixNumber(0);
    var tot3Fctr = ValueUtil.fixNumber(0);
    var tot4Fctr = ValueUtil.fixNumber(0);
    var isScore = false;  //결과 여부

    if (ValueUtil.isNull(app.lookup("cmbGradeSe").value)){
          util.Msg.alert(app, "학년 구분을 선택해주세요.");
          app.lookup("cmbGradeSe").focus();
          return false;
    }

    var dsList = app.lookup("dsList"); // 설문지문항정보
    
    for (var i = 15; i < dsList.getRowCount() - 1; i++) {
        if (ValueUtil.isNull(dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"))){
          util.Msg.alert(app, "스마트폰중독 진단 " + (i+1) + "번 문항을 입력해주세요.");
          app.lookup("rdb" + (i).toString()).focus();
          return false;
        }

        totScore += ValueUtil.fixNumber(dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
    }

    //1요인 : 1, 5, 9, 12, 13번  합계
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(0+15, "QESITM_SINGL_RSPNS_VALUE"));  
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(4+15, "QESITM_SINGL_RSPNS_VALUE"));  
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(8+15, "QESITM_SINGL_RSPNS_VALUE"));  
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(11+15, "QESITM_SINGL_RSPNS_VALUE"));  
    tot1Fctr += ValueUtil.fixNumber(dsList.getValue(12+15, "QESITM_SINGL_RSPNS_VALUE"));
    
    //3요인 : 3, 7, 10, 14번  합계
    tot3Fctr += ValueUtil.fixNumber(dsList.getValue(2+15, "QESITM_SINGL_RSPNS_VALUE"));
    tot3Fctr += ValueUtil.fixNumber(dsList.getValue(6+15, "QESITM_SINGL_RSPNS_VALUE"));
    tot3Fctr += ValueUtil.fixNumber(dsList.getValue(9+15, "QESITM_SINGL_RSPNS_VALUE"));
    tot3Fctr += ValueUtil.fixNumber(dsList.getValue(13+15, "QESITM_SINGL_RSPNS_VALUE"));

    //4요인 : 4, 8, 11, 15번  합계
    tot4Fctr += ValueUtil.fixNumber(dsList.getValue(3+15, "QESITM_SINGL_RSPNS_VALUE"));
    tot4Fctr += ValueUtil.fixNumber(dsList.getValue(7+15, "QESITM_SINGL_RSPNS_VALUE"));
    tot4Fctr += ValueUtil.fixNumber(dsList.getValue(10+15, "QESITM_SINGL_RSPNS_VALUE"));
    tot4Fctr += ValueUtil.fixNumber(dsList.getValue(14+15, "QESITM_SINGL_RSPNS_VALUE"));
    
    var optSmrtpTot = app.lookup("optSmrtpTot");
    var optSmrtp1FctrScore = app.lookup("optSmrtp1FctrScore");
    var optSmrtp3FctrScore = app.lookup("optSmrtp3FctrScore");
    var optSmrtp4FctrScore = app.lookup("optSmrtp4FctrScore");
    var cmbSmrtpResult = app.lookup("cmbSmrtpResult");
    
    optSmrtpTot.value = totScore;
    optSmrtp1FctrScore.value = tot1Fctr;
    optSmrtp3FctrScore.value = tot3Fctr;
    optSmrtp4FctrScore.value = tot4Fctr;
    
    //고위험 사용자군
    if (!isScore && totScore >= 45 ) {
        cmbSmrtpResult.value = "1";
        isScore = true;
    }

    if (!isScore && tot1Fctr >= 16 &&  tot3Fctr >= 13 && tot4Fctr >= 14) {
        cmbSmrtpResult.value = "1";
        isScore = true;
    }
    
    //잠재적 위험 사용자군
    if (!isScore && totScore >= 42 &&  totScore <= 44) {
        cmbSmrtpResult.value = "2";
        isScore = true;
    }
    
    if (!isScore && tot1Fctr >= 14 || tot3Fctr >= 12 || tot4Fctr >= 13) {
        cmbSmrtpResult.value = "2";
        isScore = true;
    }
    
    //일반 사용자군
    if (totScore <= 41 && tot1Fctr <= 13 &&  tot3Fctr <= 11 && tot4Fctr <= 12) {
        cmbSmrtpResult.value = "3";
    }
    
    //스마트폰을 전혀 사용하지 않습니다.
    if (dsList.getValue(30, "QESITM_SINGL_RSPNS_VALUE") == "3") {
        cmbSmrtpResult.value = "3";
    }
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
    
    var cmbIntnetResult= app.lookup("cmbIntnetResult").value;
    var cmbSmrtpResult= app.lookup("cmbSmrtpResult").value;

    if (ValueUtil.isNull(cmbIntnetResult)){
        util.Msg.alert(app, "인터넷중독결과확인이 필요합니다.");
        return false;
    }

    if (ValueUtil.isNull(cmbSmrtpResult)) {
        util.Msg.alert(app, "스마트폰중독결과확인이 필요합니다.");
        return false;
    }
    
    var returnValue = {
        "intnetResult" : cmbIntnetResult,
        "smrtpResult" : cmbSmrtpResult,
    };  //결과값 리턴
    
    app.close(returnValue);    
    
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
    
    app.close();    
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
        if(!nextCtrl) return;
        var nextInputId = "inp" + nextCtrl.id.replace("rdb", "");
        app.lookup(nextInputId).focus();
    } else {
        app.lookup(inputId).value = "";
        //util.Control.redraw(app, "grpData");
    }
    
}