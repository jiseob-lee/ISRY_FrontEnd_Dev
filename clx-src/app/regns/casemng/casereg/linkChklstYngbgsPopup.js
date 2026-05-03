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
			
            var dsSrvy = app.lookup("dsSrvy");
            var dsList = app.lookup("dsList");
            for (var i = 0; i < dsSrvy.getRowCount(); i++) {
                dsList.setValue(i, "QESITM_SINGL_RSPNS_VALUE", dsSrvy.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
                dsList.setValue(i, "QESITM_COMPNO_RSPNS_VALUE", dsSrvy.getValue(i, "QESITM_COMPNO_RSPNS_VALUE"));
                dsList.setValue(i, "QESITM_RSPNS_CN", dsSrvy.getValue(i, "QESITM_RSPNS_CN"));
            }
			
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
    
    var dsList = app.lookup("dsList");
    var dmSearch = app.lookup("dmSearch");
    var qustnbNm = dmSearch.getValue("QUSTNB_TMPT_NM") + " ";
    
    for(var i = 0; i < dsList.getRowCount(); i++) {
        if (i == 1 || i == 11){
            if (dsList.getValue(i-1, "QESITM_SINGL_RSPNS_VALUE") == "1" &&
                ValueUtil.isNull(dsList.getValue(i, "QESITM_COMPNO_RSPNS_VALUE"))) {
                util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
                app.lookup("cbg" + (i).toString()).focus();
                return false;
            }
            continue; 
        }
        
        if (i > 49) {

            if (i == 50 || i == 52 || i == 54 || i == 56 || i == 58 || i == 60 || i == 63) {
                console.log(i, dsList.getValue(i, "QESITM_COMPNO_RSPNS_VALUE"));
            }
            
            if (i == 51 && !ValueUtil.isNull(dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE"))) {
                if (dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE").indexOf("148") != -1 &&
                    ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN"))) {
                    util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
                    app.lookup("txa" + (i).toString()).focus();
                    return false;
                }
            }
    
//            if (i == 51 &&
//                dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE").indexOf("148") != -1 &&
//                ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN"))) {
//                util.Msg.alert(app, qustnbNm + (i+1) + "번 문항을 입력해주세요.");
//                app.lookup("txa" + (i).toString()).focus();
//                return false;
//            }

            if (i == 53 &&
                dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE").indexOf("138") != -1 &&
                ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN"))) {
                util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
                app.lookup("txa" + (i).toString()).focus();
                return false;
            }

            if (i == 55 &&
                dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE").indexOf("144") != -1 &&
                ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN"))) {
                util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
                app.lookup("txa" + (i).toString()).focus();
                return false;
            }

            if (i == 57 &&
                dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE").indexOf("134") != -1 &&
                ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN"))) {
                util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
                app.lookup("txa" + (i).toString()).focus();
                return false;
            }

            if (i == 59 &&
                dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE").indexOf("142") != -1 &&
                ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN"))) {
                util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
                app.lookup("txa" + (i).toString()).focus();
                return false;
            }

            if (i == 61 &&
                dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE").indexOf("137") != -1 &&
                ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN"))) {
                util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
                app.lookup("txa" + (i).toString()).focus();
                return false;
            }

            if (i == 64 &&
                dsList.getValue(i-1, "QESITM_COMPNO_RSPNS_VALUE").indexOf("132") != -1 &&
                ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN"))) {
                util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
                app.lookup("txa" + (i).toString()).focus();
                return false;
            }
            continue;                      
        }
        
        if (ValueUtil.isNull(dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE")) &&
            ValueUtil.isNull(dsList.getValue(i, "QESITM_RSPNS_CN")) &&
            ValueUtil.isNull(dsList.getValue(i, "QESITM_COMPNO_RSPNS_VALUE"))){
            util.Msg.alert(app, qustnbNm + getQesitmNum(i+1) + "번 문항을 입력해주세요.");
            app.lookup("rdb" + (i).toString()).focus();
            return false;
        }
    }
    
    var rtnValue = {
        "dsList": app.lookup("dsList"),
        "ds2": app.lookup("ds2"),
        "rtnType" : "Save",
    };

    app.close(rtnValue);  //설문등록은 사례등록 저장에서 처리
	
//	// 저장 서브미션 호출
//	util.Submit.send(app, "subSave", function(pbSuccess){
//		if(pbSuccess){
//            app.close(dsList);
//		}
//	});
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/**
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	//설문지템플릿관리번호 - QUSTNB_TMPT_MNG_NO
	var initValue = app.getHostProperty("initValue");
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO", initValue["QUSTNB_TMPT_MNG_NO"]);
    dmSearch.setValue("QUSTNB_MNG_NO", initValue["QUSTNB_MNG_NO"]);
    dmSearch.setValue("CASE_MNG_NO", initValue["CASE_MNG_NO"]);
    dmSearch.setValue("CASE_MNG_ODRNO", initValue["CASE_MNG_ODRNO"]);
    dmSearch.setValue("QUSTNB_TMPT_NM", initValue["QUSTNB_TMPT_NM"]);
    dmSearch.setValue("TMPT_YN", "N");
    
    app.lookup("dsSrvy").build(initValue.dsSrvy.getRowDataRanged());

	// 설문지번호가 있으면 설문지 생성 해서 설문지 정보를 리턴, 설문지번호가 있으면 생성 없이 설문지 정보 리턴
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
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

    // UI Configuration
    var group_1 = new cpr.controls.Container("grpQustnb" + grpCnt);
    group_1.fieldLabel = "학생상세";

    // Layout
    var formLayout_1 = new cpr.controls.layouts.FormLayout();
    formLayout_1.setColumns(["36px", "1fr", "1fr"]);
    formLayout_1.setColumnAutoSizing(0, true);
    formLayout_1.setRows(["25px"]);
    group_1.setLayout(formLayout_1);
    (function(container){
        var output_1 = new cpr.controls.Output("opt" + optCnt);
        output_1.value = "해당 설문에 맞는 답변을 클릭 하거나 오른쪽 입력란에 번호를 입력하세요.";
        output_1.style.setClasses(["label", "require-before"]);
        output_1.style.css("padding-left", "0px");
        output_1.style.css("padding-right", "0px");

        container.addChild(output_1, {
            "colIndex": 0,
            "rowIndex": 0,
            "colSpan": 3,
            "rowSpan": 1
        });
        var output_2 = new cpr.controls.Output("opt2");
        //output_2.value = "1:전혀아니다, 2:아니다, 3:약간아니다, 4:보통이다, 5:약간그렇다, 6:그렇다, 7:매우그렇다";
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
    var group_2 = new cpr.controls.Container("grpRelm"+ contCnt);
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

            // 문항에 숫자키 입력 INPUT BOX 추가 
            formLayout_2.setColumns(["50px", "1fr", "1fr", "36px"]);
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
                        var qesitm_sqnce = dsList.getRow(j).getValue("QESITM_SQNCE");
                        var type = dsList.getRow(j).getValue("QESITM_TYPE_SE_CD");
//                        var qesitmNum = j + 1;
                        var qesitmNum = getQesitmNum(j+1);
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
//                                        radioButton_1.addItem(new cpr.controls.Item("", ds1.getRow(z).getValue("SRVY_QESITM_EXMPL_SCORE")));              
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
                            radioButton_1.addEventListener("click", onRadioClickEvent); 
                            
                            // 문항에 숫자키 입력 INPUT BOX 추가 
                            inputBox_1.addEventListener("keyup", onGrpDataKeyup);                    
                            
                            if(beforeRadioCtrl){
                                beforeRadioCtrl.userData("nextRadioCtrl", radioButton_1);   
                            }
                            
                            beforeRadioCtrl = radioButton_1;
                            
                        } else if (type == "02") {
                            var checkBoxGroup_1 = new cpr.controls.CheckBoxGroup("cbg" + qesitm_sqnce);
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

                            checkBoxGroup_1.enabled = getCheckBoxEnabled(j+1, dsList.getValue(j, "QESITM_COMPNO_RSPNS_VALUE"));
                            
                            container.addChild(checkBoxGroup_1, {
                                "colIndex": colNum+2,
                                "rowIndex": rowNum
                            });
                        }else if (type == "04"){ // 주관식
                            var textArea_1 = new cpr.controls.TextArea("txa" + qesitm_sqnce);
                            var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce-0);
                            textArea_1.setBindContext(dataSetContext_4);
                            textArea_1.bind('value').toDataColumn('QESITM_RSPNS_CN');

//                            textArea_1.enabled = getTextAreaEnabled(j+1, dsList.getValue(j, "QESITM_RSPNS_CN"));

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
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlSave = e.control;
    
    doSave();
    
//    var dsList = app.lookup("dsList");
//    app.close(dsList);
    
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
        "ds2": app.lookup("ds2"),
        "rtnType" : "Cancel",
    };

    app.close(rtnValue);
}


/**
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
    
    if (ctrl.id == "rdb0") {
        if (idx == "1") {
            util.Control.setEnable(app, true, "cbg1");
        } else {
            util.Control.setEnable(app, false, "cbg1");
            util.Control.setValue(app, "cbg1", "");
        }
    }
    if (ctrl.id == "rdb10") {
        if (idx == "1") {
            util.Control.setEnable(app, true, "cbg11");
        } else {
            util.Control.setEnable(app, false, "cbg11");
            util.Control.setValue(app, "cbg11", "");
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

/**
 * 라디오버튼에서 버튼 클릭 
 */
function onRadioClickEvent(e){
    var ctrl = e.control;
    util.Control.redraw(app, "grpData");
    
    switch (ctrl.id) {
        case "rdb0":
            ctrl.value == "1" ? util.Control.setEnable(app, true, "cbg1") : 
                                util.Control.setEnable(app, false, "cbg1"); util.Control.setValue(app, "cbg1", "");
            break;
        case "rdb10":
            ctrl.value == "1" ? util.Control.setEnable(app, true, "cbg11") : 
                                util.Control.setEnable(app, false, "cbg11"); util.Control.setValue(app, "cbg11", "");
            break;
    }
    
    var checkBoxGroup_1 = new cpr.controls.CheckBoxGroup("cbg1");
    var item = checkBoxGroup_1.getItem(1);
    console.log(item);

}

/**
 * 설문지 번호를 구한다.
 */
function getQesitmNum(qesitmNum){
    
    if (qesitmNum == 1) {
        return qesitmNum;
    }
    
    if (qesitmNum == 2) {
        return qesitmNum - 1 +"-1";
    }
    
    if (qesitmNum >= 3 && qesitmNum < 12) {
        return qesitmNum - 1;
    }

    if (qesitmNum == 12) {
        return " "+qesitmNum - 2 +"-1";
    }

    if (qesitmNum >= 13 && qesitmNum < 52) {
        return qesitmNum - 2;
    }

    if (qesitmNum == 52) {
        return " "+qesitmNum - 3 +"-1";
    }

    if (qesitmNum == 53) {
        return qesitmNum - 3;
    }

    if (qesitmNum == 54) {
        return " "+qesitmNum - 4 +"-1";
    }

    if (qesitmNum == 55) {
        return qesitmNum - 4;
    }

    if (qesitmNum == 56) {
        return " "+qesitmNum - 5+"-1";
    }

    if (qesitmNum == 57) {
        return qesitmNum - 5;
    }

    if (qesitmNum == 58) {
        return " "+qesitmNum - 6+"-1";
    }

    if (qesitmNum == 59) {
        return qesitmNum - 6;
    }

    if (qesitmNum == 60) {
        return " "+qesitmNum - 7+"-1";
    }

    if (qesitmNum == 61) {
        return qesitmNum - 7;
    }

    if (qesitmNum == 62) {
        return " "+qesitmNum - 8+"-1";
    }

    if (qesitmNum >= 63 && qesitmNum < 65) {
        return qesitmNum - 8;
    }

    if (qesitmNum == 65) {
        return " "+qesitmNum - 9+"-1";
    }

}


/**
 * 보조 설문문항 enable 여부 getTrueFalse
 */
function getCheckBoxEnabled(qesitmNum, rspnsValue){
    
    if (qesitmNum == 2 || qesitmNum == 12) {
        if (!ValueUtil.isNull(rspnsValue)) {
            return true;            
        } else {
            return false;
        }
    }

    return true;
        
}

/**
 * 보조 설문문항 enable 여부 getTrueFalse
 */
function getTextAreaEnabled(qesitmNum, rspnsValue){
    
    console.log(qesitmNum, rspnsValue);

    if (qesitmNum == 52 || qesitmNum == 54) {
        if (!ValueUtil.isNull(rspnsValue)) {
            return true;            
        } else {
            return false;
        }
    }

    return true;
        
}
