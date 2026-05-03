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

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
               
    }, initValue);   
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
    dmSearch.setValue("QUSTNB_MNG_NO" ,initValue["QUSTNB_MNG_NO"]);
    dmSearch.setValue("MNGR_YN", initValue["MNGR_YN"]);
//	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		  var dtl = app.lookup("dmQustnbMngInfo");
		  
		  util.Control.redraw(app, "grpSearchContents");
		  doList();
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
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
    var group_1 = new cpr.controls.Container("grp1" + grpCnt);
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
        output_1.value = "다음 문항에 얼마나 동의하시는지 체크해 주세요.";
        output_1.style.setClasses(["label", "require"]);
        container.addChild(output_1, {
            "colIndex": 0,
            "rowIndex": 0,
            "colSpan": 2,
            "rowSpan": 1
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
    var group_2 = new cpr.controls.Container("grpCont"+ contCnt);
    // Layout
    var verticalLayout_2 = new cpr.controls.layouts.VerticalLayout();
    group_2.setLayout(verticalLayout_2);
    (function(container){
        
        for (var i=0;i<ds2.getRowCount();i++) {
            console.log("MNGR_MNG_PRVSON_YN", ds2.getRow(i).getValue("MNGR_MNG_PRVSON_YN"));
            console.log("MNGR_MNG_PRVSON_YN", ds2.getRow(i).getValue("MNGR_MNG_PRVSON_YN"));
            console.log("MNGR_MNG_PRVSON_YN", ds2.getRow(i).getValue("MNGR_MNG_PRVSON_YN"));
            console.log("MNGR_MNG_PRVSON_YN", ds2.getRow(i).getValue("MNGR_MNG_PRVSON_YN"));
            if("N" == app.lookup("dmSearch").getValue("MNGR_YN") && ds2.getRow(i).getValue("MNGR_MNG_PRVSON_YN") != app.lookup("dmSearch").getValue("MNGR_YN")) {
                continue;
            }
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
            formLayout_2.setColumns(["36px", "1fr", "1fr"]);
            formLayout_2.setUseColumnShade(0, true);
            formLayout_2.setUseColumnShade(1, true);
            formLayout_2.setColumnAutoSizing(0, true);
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
                                "rowIndex": rowNum
                            });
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
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    app.close();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    util.Msg.confirm(app, "설문을 제출 하시겠습니까?", null, function(){
        util.Submit.send(app, "subSave", function(pbSuccess){
            if(pbSuccess){
                util.Msg.alert(app, "저장되었습니다.");
    //          var dtl = app.lookup("dmQustnbMngInfo");
    //          
    //          util.Control.redraw(app, "grpSearchContents");
    //          doList();
            }
        });
    });
}
