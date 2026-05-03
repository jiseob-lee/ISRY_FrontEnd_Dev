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
var rdbList = [];
var rdbId = "";
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
//function doList(psStatus){
//
//	//조회 서브미션 호출
//	util.Submit.send(app, "subList", function(pbSuccess){
//		if(pbSuccess) {
//			if(psStatus == "save"){
//				//갱신된 데이터가 조회되었습니다.
//				util.Msg.notify(app, "INF-M005");
//			}else{
//				//조회되었습니다.
//				util.Msg.notify(app, "INF-M001");
//			}
//			
//			drawGrpData();
//		}
//	});
//}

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
//			doList("save");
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

    dmSearch.setValue("QUSTNB_TMPT_MNG_NO" ,initValue["QUSTNB_TMPT_MNG_NO"]); // 설문지템플릿관리번호
    dmSearch.setValue("SRVY_RSPNS_MNG_NO" ,initValue["SRVY_RSPNS_MNG_NO"]);//응답관리번호
    dmSearch.setValue("CASE_MNG_NO" ,initValue["CASE_MNG_NO"]);
    dmSearch.setValue("CASE_MNG_ODRNO" ,initValue["CASE_MNG_ODRNO"]);
    if(initValue["READONLY"] != null){
        app.lookup("grpData").readOnly = true;
        app.lookup("btnSave").visible = false;
    }
    
    if(!initValue["QUSTNB_MNG_NO"] || initValue["QUSTNB_MNG_NO"] == ''){
        //설문지 복사
        var ds1 = app.lookup("ds1");
        ds1.getRow(0);
        ds1.addRow().setValue("QUSTNB_TMPT_MNG_NO", initValue["QUSTNB_TMPT_MNG_NO"]);
        
        util.Submit.send(app, "subSrvySave", function(pbSuccess){
            if(pbSuccess) {
                dmSearch.setValue("QUSTNB_MNG_NO" ,app.lookup("ds2").getRowData(0).QUSTNB_MNG_NO);    
                
                // 화면 구성시 필요한 데이터 조회
                util.Submit.send(app, "subOnload", function(pbSuccess){
                    if(pbSuccess){
                      var dtl = app.lookup("dmQustnbMngInfo");
                      drawGrpData();
                      util.Control.redraw(app, "grpSearchContents");
                    }
                });
            }
        });
        
    }else{
        dmSearch.setValue("QUSTNB_MNG_NO" ,initValue["QUSTNB_MNG_NO"]);
        // 화면 구성시 필요한 데이터 조회
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
              var dtl = app.lookup("dmQustnbMngInfo");
              drawGrpData();
              util.Control.redraw(app, "grpSearchContents");
            }
        });
        
        
    }
    

	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
//function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
//	
//	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
//	
//	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;
//	
////	doList();
//}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
//function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
//		
//	util.DataMap.reset(app, "dmSearch");
//}

/*
 * 데이터 받아 온 뒤 동적 화면 구성을 위한 함수.
 * 화면을 그려주기 위한 이벤트
 */
function drawGrpData() {
    var dsList = app.lookup("dsList"); // 설문지문항정보
    var ds3 = app.lookup("ds3"); // 설문문항상세정보
    var container = app.lookup("grpData");
    var grp_nm;
    
    var beforeRadioCtrl = null;
    
    // Layout
    var verticalLayout_3 = new cpr.controls.layouts.VerticalLayout();
    verticalLayout_3.scrollable = false;
    verticalLayout_3.spacing = 10;
    container.setLayout(verticalLayout_3);
    (function(container){
        // 해당 내용 부터 반복문 돌아야 함. QESITM_TYPE_SE_CD
        // 01   단일선택형 || 03 척도형
        // 02  다중선택형 
        // 04  서술형
        for (var i=0;i<dsList.getRowCount();i++) {
            var type = dsList.getRow(i).getValue("QESITM_TYPE_SE_CD");
            var group_4 = new cpr.controls.Container("grp"+ i+1);
            var qesitm_sqnce = dsList.getRow(i).getValue("QESITM_SQNCE");
            if(!grp_nm || grp_nm != getGroup(qesitm_sqnce)){
                grp_nm = getGroup(qesitm_sqnce);
                var userDefinedControl_2 = new udc.com.comFormTitle("comFormTitle" + qesitm_sqnce);
                userDefinedControl_2.title = grp_nm;
                container.addChild(userDefinedControl_2, {
                    "autoSize": "none",
                    "width": "900px",
                    "height": "25px"
                });
            }
            
            var formLayout_2 = new cpr.controls.layouts.FormLayout();
            
            formLayout_2.topMargin = "4px";
            formLayout_2.rightMargin = "5px";
            formLayout_2.bottomMargin = "4px";
            formLayout_2.leftMargin = "5px";
            formLayout_2.horizontalSpacing = "10px";
            formLayout_2.verticalSpacing = "8px";
            formLayout_2.horizontalSeparatorWidth = 1;
            
            formLayout_2.setColumns(["1fr", "40px"]);
            formLayout_2.setUseColumnShade(0, true);
            formLayout_2.setColumnAutoSizing(0, true);
            formLayout_2.setUseColumnShade(1, false);
            formLayout_2.setColumnAutoSizing(1, false);
            formLayout_2.setRows(["25px", "25px"]);
            formLayout_2.setRowAutoSizing(0, false);
            formLayout_2.setRowAutoSizing(1, false);
            group_4.setLayout(formLayout_2);                     
            
            (function(container){
                if ("01" == type || "03" == type) { // 단일형 || 척도형
                    var output_7 = new cpr.controls.Output("opt"+qesitm_sqnce);
                    //if(app.lookup("dmSearch").getValue("QUSTNB_TMPT_MNG_NO") == "TM2023021000001"){
                    if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000050"){
                        output_7.value = '49 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000052"){
                        output_7.value = '50 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000054"){
                        output_7.value = '51 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000056"){
                        output_7.value = '52 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000057"){
                        output_7.value = '53 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else {
                        output_7.value = ((qesitm_sqnce-0)+1) + ' . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    }
                    //} else {
                    //    output_7.value = ((qesitm_sqnce-0)+1) + ' . ' + dsList.getRow(i).getValue("QESITM_CN");
                    //}
                    
                    container.addChild(output_7, {
                        "colIndex": 0,
                        "rowIndex": 0,
                        "colSpan": 2,
                        "rowSpan": 1,
                        "leftSpacing": 10
                    });
                    var radioButton_1 = new cpr.controls.RadioButton("rdb"+qesitm_sqnce);
                    radioButton_1.colCount = 0;
                    
                    (function(radioButton_1){
                        for(var j=0;j<ds3.getRowCount();j++) {
                            if (ds3.getRow(j).getValue("QESITM_MNG_NO") == dsList.getRow(i).getValue("QESITM_MNG_NO")) {
                                radioButton_1.addItem(new cpr.controls.Item(ds3.getRow(j).getValue("SRVY_QESITM_EXMPL_CN"), ds3.getRow(j).getValue("SRVY_QESITM_EXMPL_SCORE")));
                            }
                        }                       
                    })(radioButton_1);
                    var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce-0);
                    radioButton_1.setBindContext(dataSetContext_4);
                    radioButton_1.bind('value').toDataColumn('CHTY_QESITM_RSPNS_VALUE');
                    
                    container.addChild(radioButton_1, {
                        "colIndex": 0,
                        "rowIndex": 1,
                        "colSpan": 2,
                        "rowSpan": 1,
                        "leftSpacing": 30
                    });
                    rdbList.push(radioButton_1.id);
                    
                    // 문항에 숫자키 입력 INPUT BOX 추가 
                    var inputBox_1 = new cpr.controls.InputBox("inp" + qesitm_sqnce);
                    inputBox_1.setBindContext(dataSetContext_4);
                    rdbList.push(inputBox_1);                            
                    inputBox_1.bind('value').toDataColumn('CHTY_QESITM_RSPNS_VALUE');
                    inputBox_1.style.css({
                        "background-color": "white"
                    })
                    container.addChild(inputBox_1, {
                        "colIndex": 1,
                        "width": "40px",
                        "height": "25px",
                        "left": "10px",
                        "top": "10px",
                        "margin": "5px",
                        "rowIndex": 1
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
                    
                } else if(type == '04'){ //서술형
                    var output_7 = new cpr.controls.Output("opt"+qesitm_sqnce);
                    if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000049"){
                        output_7.value = '48-1 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000051"){
                        output_7.value = '49-1 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000053"){
                        output_7.value = '50-1 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else if(dsList.getRow(i).getValue("QESITM_MNG_NO") == "QN2023021000055"){
                        output_7.value = '51-1 . ' + dsList.getRow(i).getValue("QESITM_CN");        
                    } else {
                        output_7.value = ((qesitm_sqnce-0)+1) + ' . ' + dsList.getRow(i).getValue("QESITM_CN");
                    }
                    container.addChild(output_7, {
                        "colIndex": 0,
                        "rowIndex": 0,
                        "colSpan": 2,
                        "rowSpan": 1,
                        "leftSpacing": 10
                    });
                    var textArea_1 = new cpr.controls.TextArea("txa"+qesitm_sqnce);
                    var dataSetContext_4 = new cpr.bind.DataRowContext(app.lookup('dsList'), qesitm_sqnce-0);
                    textArea_1.setBindContext(dataSetContext_4);
                    textArea_1.bind('value').toDataColumn('QESITM_RSPNS_CN');
                    container.addChild(textArea_1, {
                        "colIndex": 0,
                        "rowIndex": 1,
                        "colSpan": 2,
                        "rowSpan": 1,
                        "leftSpacing": 30
                    });
                }
            })(group_4);
            container.addChild(group_4, {
                "autoSize": "height",
                "width": "1260px",
                "height": "85px"
            });
        }    
    })(container);
}

function getGroup(QESITM_SQNCE){
    var idx = app.lookup('qustnbList').getRowCount();
    var grp;
    for(var i=0;i<idx;i++){
        var obj = app.lookup('qustnbList').getRowData(i);
        if((QESITM_SQNCE-0) >= (obj.QUSTNB_BGNG_QESITM_NO-0) && QESITM_SQNCE <= (obj.QUSTNB_END_QESITM_NO-0)){
            grp = obj.QUSTNB_RELM_ESNTAL_NM;
            break;
        }
    }
    return grp;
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
    var dsList = app.lookup("dsList"); // 항목별 응답
    var dmSearch = app.lookup("dmSearch");
    var qustnbTmptMngNo = dmSearch.getValue("QUSTNB_TMPT_MNG_NO"); // 설문지 템플릿 관리번호
    //필수값 체크 해야함
    if(qustnbTmptMngNo == "TM2023021300001" || qustnbTmptMngNo == "TM2023021300002"){ // 위기스크리닝
        for(var j = 0; j < dsList.getRowCount(); j++){
            if(ValueUtil.isNull(dsList.getRowData(j).CHTY_QESITM_RSPNS_VALUE)){
                var qesitmCn = dsList.getRowData(j).QESITM_CN;
                var qesitmSeq = Number(dsList.getRowData(j).QESITM_SQNCE) + 1;
                util.Msg.alert(app, "'"+ qesitmSeq + " . " + qesitmCn + "'의 결과를 선택해주시기 바랍니다.");
                return;
            }
        }    
    }
    
    //설문확인문항
    var dsIdntyQesitmList = app.lookup("dsIdntyQesitmList");
    var dsIdntyQesitm = app.lookup("dsIdntyQesitm");
    var upCmmnsCd = ""; // 상위코드
    switch(qustnbTmptMngNo){
        case "TM2023021000001" :
            upCmmnsCd = "0401";
            break;
        case "TM2023021000002" :
            upCmmnsCd = "0402";
            break;
        case "TM2023021000003" :
            upCmmnsCd = "0501";
            break;
        case "TM2023021000004" :
            upCmmnsCd = "0502";
            break;
    }
    dsIdntyQesitmList.setFilter("UP_CMMNS_CD_VALUE == '"+upCmmnsCd+"'");
    for(var i = 0; i < dsIdntyQesitmList.getRowCount(); i++){
        var IdntyQesitmMngNo = dsIdntyQesitmList.getValue(i, "CMMNS_CD_VALUE_NM"); // 문항번호
        var IdntyQesitmScore =  dsIdntyQesitmList.getValue(i, "ADDTNG_MNG_VALUE1").split(","); // 확인문항점수
        for(var j = 0; j < IdntyQesitmScore.length; j++){
            for(var k = 0; k < dsList.getRowCount(); k++){
                var qesitmScore = dsList.getRowData(k).CHTY_QESITM_RSPNS_VALUE; 
                var qesitmMngNo = dsList.getRowData(k).QESITM_MNG_NO;
                if(qesitmScore == IdntyQesitmScore[j] && qesitmMngNo == IdntyQesitmMngNo){
                    var ds3 = app.lookup("ds3");
                    var answerCn = "";
                    for(var l = 0; l < ds3.getRowCount(); l++){
                        if(ds3.getValue(l, "QESITM_MNG_NO") == qesitmMngNo && ds3.getValue(l, "SRVY_QESITM_EXMPL_SCORE") == qesitmScore){
                            answerCn = ds3.getValue(l, "SRVY_QESITM_EXMPL_CN");
                        }
                    }
                    var rowData = {
                        "QUSTNB_TMPT_MNG_NO" : qustnbTmptMngNo,
                        "QESITM_MNG_NO" : IdntyQesitmMngNo,
                        "QESITM_SINGL_RSPNS_VALUE" : qesitmScore,
                        "QESITM_RSPNS_CN" : answerCn
                    }
                    dsIdntyQesitm.addRowData(rowData);
                }
            }        
        }
        
    }
    
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            // 정서 행동 특성검사 관련 변수
            var suicideYn = "N";
            var emotionAct= 0; // 정서행동특성검사 점수
            
            // 인터넷 스마트폰 진단 변수
            var score_1 = 0;    // 1요인
            var score_3 = 0;    // 3요인
            var score_4 = 0;    // 4요인
            var score_sum = 0;  // 요인 합계
            var smartYn = "Y";
            
            // 위기스크리닝
            var crisisScrennText = "";  // 위기스크리닝 결과 텍스트
            var crisisScrenn = "";      // 위기스크리닝 결과
            var crisisScrenn1 = 0;      // 위기스크리닝 가정폭력
            var crisisScrenn2 = 0;      // 위기스크리닝 아동학대
            var crisisScrennSum = 0;    // 위기스크리닝 합계점수
            
            // 심리정서환경척도
            var anxietDepres = 0;               // 1.우울불안
            var surpluGhvrAtentaCnctrImpls = 0; // 2.과잉행동·주의집중·충동
            var defianCndct = 0;                // 3.반항·품행
            var delusiAuha = 0;                 // 4.망상·환청
            var addc = 0;                       // 5.중독
            var sucdeSlfijr = 0;                // 6.자살·자해
            var housekEnvrn = 0;                // 7.가정환경
            var fridaEnvrn = 0;                 // 8.또래관계
            var rgnSoctyEnvrn = 0;              // 9.지역사회환경
            var prtctnFctr = 0;                 // 10.보호요인
            var parntsSndterRel = 0;            // 11.부모·자녀관계
            
            // 자립역량척도
            var dignit = 0;                     // 1.자존감
            var sincer = 0;                     // 2.성실성
            var schulwEffica = 0;              // 3.학업효능감
            var coseInfoExplrActvt = 0;      // 4.진로정보탐색활동
            var socialSeofco = 0;              // 5.사회적유능감
            
            for(var i = 0; i < dsList.getRowCount(); i++){
                var tempQesitmMngNo = dsList.getRowData(i).QESITM_MNG_NO;
                if(qustnbTmptMngNo == "TM2022080200001" || qustnbTmptMngNo == "TM2022081100008"){ // 정서 · 행동특성검사 설문
                    emotionAct += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    if(qustnbTmptMngNo == "TM2022081100008"){ // 정서 · 행동특성검사 설문 - AMPQ-Ⅱ
                        // 지속적으로 자살을 생각하거나 구체적인 계획을 세운 적이 있다.
                        if(tempQesitmMngNo == "QN2022081100133"){ 
                            if(Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE) >= 2){
                                suicideYn = "Y"; // 자살면담기록지 대상
                            }
                        }  
                    }
                } else if(qustnbTmptMngNo == "TM2022081100001"){ // 인터넷 중독 진단
                    //인터넷 1요인 합 시작
                    if(tempQesitmMngNo == "QN2022081100001" || tempQesitmMngNo == "QN2022081100005" || tempQesitmMngNo == "QN2022081100009" || tempQesitmMngNo == "QN2022081100012" || tempQesitmMngNo == "QN2022081100015"){
                        score_1 = score_1 + Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    //인터넷 3요인 합 시작
                    if(tempQesitmMngNo == "QN2022081100003" || tempQesitmMngNo == "QN2022081100007" || tempQesitmMngNo == "QN2022081100010" || tempQesitmMngNo == "QN2022081100013"){
                        score_3 = score_3 + Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    //인터넷 4요인 합 시작
                    if(tempQesitmMngNo == "QN2022081100004" || tempQesitmMngNo == "QN2022081100008" || tempQesitmMngNo == "QN2022081100011" || tempQesitmMngNo == "QN2022081100014"){
                        score_4 = score_4 + Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                } else if(qustnbTmptMngNo == "TM2022081100009"){ // 스마트폰 중독 진단
                    //스마트폰 1요인 합 시작
                    if(tempQesitmMngNo == "QN2022081100016" || tempQesitmMngNo == "QN2022081100020" || tempQesitmMngNo == "QN2022081100024" || tempQesitmMngNo == "QN2022081100027" || tempQesitmMngNo == "QN2022081100028"){
                        score_1 = score_1 + Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    //스마트폰 3요인 합 시작
                    if(tempQesitmMngNo == "QN2022081100018" || tempQesitmMngNo == "QN2022081100022" || tempQesitmMngNo == "QN2022081100025" || tempQesitmMngNo == "QN2022081100029"){
                        score_3 = score_3 + Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    //스마트폰 4요인 합 시작
                    if(tempQesitmMngNo == "QN2022081100019" || tempQesitmMngNo == "QN2022081100023" || tempQesitmMngNo == "QN2022081100026" || tempQesitmMngNo == "QN2022081100030"){
                        score_4 = score_4 + Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    //스마트폰 사용여부 체크
                    if(tempQesitmMngNo == "QN2022081100031"){
                        if(Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE) == 3){ // 스마트폰을 전혀 사용 안함
                            smartYn = "N";
                        }
                    }
                } else if(qustnbTmptMngNo == "TM2023021300001"){ // 아동학대 위기상황 확인(9~10세용)
                    if(tempQesitmMngNo == "QN2023021300001" || tempQesitmMngNo == "QN2023021300002"){ // 가정폭력
                        if(Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE) == 1){
                            crisisScrenn1 += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                        }
                    }
                    if(tempQesitmMngNo == "QN2023021300003" || tempQesitmMngNo == "QN2023021300004"
                    || tempQesitmMngNo == "QN2023021300005" || tempQesitmMngNo == "QN2023021300006"){ // 아동학대
                        if(Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE) == 1){
                            crisisScrenn2 += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                        }
                    }
                } else if(qustnbTmptMngNo == "TM2023021300002"){ // 아동학대 위기상황 확인(11~24세용)
                    if(tempQesitmMngNo == "QN2023021300001" || tempQesitmMngNo == "QN2023021300002"){ // 가정폭력
                        if(Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE) == 1){
                            crisisScrenn1 += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                        }
                    }
                    if(tempQesitmMngNo == "QN2023021300005" || tempQesitmMngNo == "QN2023021300006"){ // 아동학대
                        if(Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE) == 1){
                            crisisScrenn2 += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                        }
                    }
                } else if(qustnbTmptMngNo == "TM2023021000001" || qustnbTmptMngNo == "TM2023021000002"){ // 심리정서환경척도
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "1"){
                        anxietDepres += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "2"){
                        surpluGhvrAtentaCnctrImpls += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "3"){
                        defianCndct += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "4"){
                        delusiAuha += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "5"){
                        addc += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "6"){
                        sucdeSlfijr += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "7"){
                        housekEnvrn += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "8"){
                        // 내게는 속마음... 등 또래관계 역채점 문항 3개
                        if(tempQesitmMngNo == "QN2023021000015" || tempQesitmMngNo == "QN2023021000023" || tempQesitmMngNo == "QN2023021000061"){
                            var reversePoint = 0;
                            if(Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE) > 0){
                                reversePoint = 6 - Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                            }
                            fridaEnvrn += reversePoint;
                        } else {
                            fridaEnvrn += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                        }
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "9"){
                        rgnSoctyEnvrn += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "10"){
                        prtctnFctr += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "11"){
                        parntsSndterRel += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                } else if(qustnbTmptMngNo == "TM2023021000003" || qustnbTmptMngNo == "TM2023021000004"){ // 자립역량척도
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "1"){
                        dignit += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "2"){
                        sincer += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "3"){
                        schulwEffica += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "4"){
                        coseInfoExplrActvt += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                    if(dsList.getRowData(i).CHTY_QESITM_ESNTAL_NO == "5"){
                        socialSeofco += Number(dsList.getRowData(i).CHTY_QESITM_RSPNS_VALUE);
                    }
                }
            }
            crisisScrennSum = crisisScrenn1 + crisisScrenn2;
            if(crisisScrennSum > 0){
                crisisScrenn = "고위험군";
            } else {
                crisisScrenn = "일반군 및 잠재군";
            }
            crisisScrennText = "가정폭력 : " + crisisScrenn1 + ", 아동학대 : " + crisisScrenn2
                         + ", 합계 : " + crisisScrennSum + "  " + crisisScrenn;
                         
            dmSearch.setValue("SUICIDE_SRVY_YN", suicideYn);
            dmSearch.setValue("SCORE_1", score_1);
            dmSearch.setValue("SCORE_3", score_3);
            dmSearch.setValue("SCORE_4", score_4);
            dmSearch.setValue("SMART_YN", smartYn);
            score_sum = score_1 + score_3 + score_4;
            // 위기스크리닝 결과
            dmSearch.setValue("CRISIS_SCRENN_RESULT", crisisScrennText);
            
            // 심리정서환경척도
            dmSearch.setValue("ANXIET_DEPRES_SCORE", anxietDepres);
            dmSearch.setValue("SURPLU_GHVR_ATENTA_CNCTR_IMPLS_SCORE", surpluGhvrAtentaCnctrImpls);
            dmSearch.setValue("DEFIAN_CNDCT_SCORE", defianCndct);
            dmSearch.setValue("DELUSI_AUHA_SCORE", delusiAuha);
            dmSearch.setValue("ADDC_SCORE", addc);
            dmSearch.setValue("SUCDE_SLFIJR_SCORE", sucdeSlfijr);
            dmSearch.setValue("HOUSEK_ENVRN_SCORE", housekEnvrn);
            dmSearch.setValue("FRIDA_ENVRN_SCORE", fridaEnvrn);
            dmSearch.setValue("RGN_SOCTY_ENVRN_SCORE", rgnSoctyEnvrn);
            dmSearch.setValue("PRTCTN_FCTR_SCORE", prtctnFctr);
            dmSearch.setValue("PARNTS_SNDTER_REL_SCORE", parntsSndterRel);
            
            var riskGroups = "위험군"
            var standardGroups = "일반군"
            if(qustnbTmptMngNo == "TM2023021000001"){ //1.심리정서환경척도(13~24세용)
                dmSearch.setValue("RGN_SOCTY_ENVRN_RESULT_NM", "-"); // 지역사회 환경
                dmSearch.setValue("PRTCTN_FCTR_RESULT_NM", "-"); // 보호요인
                dmSearch.setValue("PARNTS_SNDTER_REL_RESULT_NM", "-"); // 부모자녀관계
                if(anxietDepres >= 42){ // 불안·우울
                    dmSearch.setValue("ANXIET_DEPRES_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("ANXIET_DEPRES_RESULT_NM", standardGroups);
                }
                if(surpluGhvrAtentaCnctrImpls >= 29){ // 과잉행동·주의집중·충동
                    dmSearch.setValue("SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM", standardGroups);
                }
                if(defianCndct >= 14){ // 반항·품행
                    dmSearch.setValue("DEFIAN_CNDCT_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("DEFIAN_CNDCT_RESULT_NM", standardGroups);
                }
                if(delusiAuha >= 7){ // 망상·환청
                    dmSearch.setValue("DELUSI_AUHA_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("DELUSI_AUHA_RESULT_NM", standardGroups);
                }
                if(housekEnvrn >= 7){ // 가정환경
                    dmSearch.setValue("HOUSEK_ENVRN_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("HOUSEK_ENVRN_RESULT_NM", standardGroups);
                }
                if(fridaEnvrn >= 10){ // 또래환경
                    dmSearch.setValue("FRIDA_ENVRN_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("FRIDA_ENVRN_RESULT_NM", standardGroups);
                }
                if(addc >= 8){ // 중독
                    dmSearch.setValue("ADDC_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("ADDC_RESULT_NM", standardGroups);
                }
                if(sucdeSlfijr >= 9){ // 중독
                    dmSearch.setValue("SUCDE_SLFIJR_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SUCDE_SLFIJR_RESULT_NM", standardGroups);
                }
            } else if(qustnbTmptMngNo == "TM2023021000002"){ //3.심리정서환경척도(9~12세용)
                dmSearch.setValue("DELUSI_AUHA_RESULT_NM", "-"); // 망상 환청
                dmSearch.setValue("SUCDE_SLFIJR_RESULT_NM", "-"); // 자살자해
                dmSearch.setValue("HOUSEK_ENVRN_RESULT_NM", "-"); // 가정환경
                dmSearch.setValue("PRTCTN_FCTR_RESULT_NM", "-"); // 보호요인
                dmSearch.setValue("RGN_SOCTY_ENVRN_RESULT_NM", "-"); // 지역사회환경
                if(anxietDepres >= 27){ // 불안·우울
                    dmSearch.setValue("ANXIET_DEPRES_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("ANXIET_DEPRES_RESULT_NM", standardGroups);
                }
                if(surpluGhvrAtentaCnctrImpls >= 22){ // 과잉행동·주의집중·충동
                    dmSearch.setValue("SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM", standardGroups);
                }
                if(defianCndct >= 9){ // 반항·품행
                    dmSearch.setValue("DEFIAN_CNDCT_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("DEFIAN_CNDCT_RESULT_NM", standardGroups);
                }
                if(addc >= 6){ // 중독
                    dmSearch.setValue("ADDC_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("ADDC_RESULT_NM", standardGroups);
                }
                if(parntsSndterRel >= 7){ // 부모자녀관계
                    dmSearch.setValue("PARNTS_SNDTER_REL_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("PARNTS_SNDTER_REL_RESULT_NM", standardGroups);
                }
                if(fridaEnvrn >= 7){ // 또래환경
                    dmSearch.setValue("FRIDA_ENVRN_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("FRIDA_ENVRN_RESULT_NM", standardGroups);
                }
            }            
            // 자립역량척도
            dmSearch.setValue("DIGNIT_SCORE", dignit);
            dmSearch.setValue("SINCER_SCORE", sincer);
            dmSearch.setValue("SCHULW_EFFICA_SCORE", schulwEffica);
            dmSearch.setValue("COSE_INFO_EXPLR_ACTVT_SCORE", coseInfoExplrActvt);
            dmSearch.setValue("SOCIAL_SEOFCO_SCORE", socialSeofco);
            if(qustnbTmptMngNo == "TM2023021000003"){ // 자립역량척도(13~24세용)
                if(dignit <= 19){ // 자존감
                    dmSearch.setValue("DIGNIT_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("DIGNIT_RESULT_NM", standardGroups);
                }
                if(sincer <= 15){ // 성실성
                    dmSearch.setValue("SINCER_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SINCER_RESULT_NM", standardGroups);
                }
                if(schulwEffica <= 13){ // 학업효능감
                    dmSearch.setValue("SCHULW_EFFICA_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SCHULW_EFFICA_RESULT_NM", standardGroups);
                }
                if(coseInfoExplrActvt <= 13){ // 진로정보 탐색활동
                    dmSearch.setValue("COSE_INFO_EXPLR_ACTVT_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("COSE_INFO_EXPLR_ACTVT_RESULT_NM", standardGroups);
                }
                if(socialSeofco <= 18){ // 사회적 유능감
                    dmSearch.setValue("SOCIAL_SEOFCO_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SOCIAL_SEOFCO_RESULT_NM", standardGroups);
                }
            } else if(qustnbTmptMngNo == "TM2023021000004"){ // 자립역량척도(9~12세용)
                dmSearch.setValue("COSE_INFO_EXPLR_ACTVT_RESULT_NM", "-"); // 진로정보 탐색활동
                if(dignit <= 14){ // 자존감
                    dmSearch.setValue("DIGNIT_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("DIGNIT_RESULT_NM", standardGroups);
                }
                if(sincer <= 7){ // 성실성
                    dmSearch.setValue("SINCER_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SINCER_RESULT_NM", standardGroups);
                }
                if(schulwEffica <= 6){ // 학업효능감
                    dmSearch.setValue("SCHULW_EFFICA_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SCHULW_EFFICA_RESULT_NM", standardGroups);
                }
                if(socialSeofco <= 8){ // 사회적 유능감
                    dmSearch.setValue("SOCIAL_SEOFCO_RESULT_NM", riskGroups);
                } else {
                    dmSearch.setValue("SOCIAL_SEOFCO_RESULT_NM", standardGroups);
                }
            }
            var grdngScore = 0;
            
            if(emotionAct > 0){
                grdngScore = emotionAct;
            }
            if(score_sum > 0){
                grdngScore = score_sum;
            }
            if(crisisScrennSum > 0){
                grdngScore = crisisScrennSum;
            }
            
            dmSearch.setValue("GRDNG_SCORE", grdngScore);
            
            app.getHost().returnValue = dmSearch;
            app.close();
            
        }
    });
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    //dmSearch.setValue("SRVY_RSPNS_MNG_NO" ,initValue["SRVY_RSPNS_MNG_NO"]);
    //기 작성된 건에 대한 삭제 처리
    if(!!app.lookup('dmSearch').getValue('SRVY_RSPNS_MNG_NO')){
        util.Submit.send(app, "subDelete", function(pbSuccess){
            if(pbSuccess){

            }
        });
        
    }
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
    var ctrl = e.control;
    var idx = (e.code).substr(-1);
    var minVal = 0; // 최저점
    var maxVal = 0; // 최고점
    /*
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
    */
    if(idx >= minVal && idx <= maxVal){
        ctrl.value = idx;
        /**@type cpr.controls.RadioButton*/
        var nextCtrl = ctrl.userData("nextRadioCtrl");  
        
        if(!nextCtrl) return;
        
        nextCtrl.focus();
    }
    
}

function clickEvent(){
    util.Control.redraw(app, "grpData");
}