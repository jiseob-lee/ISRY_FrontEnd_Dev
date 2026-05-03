/************************************************
 * @파일명 : conQuestionStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 19. 오후 3:22:58
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 7. Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    var dmSearch = app.lookup("dmSearch");   
    if(dmSearch.getValue("TABINDEX") == ""){
        dmSearch.setValue("TABINDEX", "1");    
    }else{        
        dmSearch.setValue("TABINDEX", psStatus);
    }
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");                                
                
                var tabIndex = app.lookup("dmSearch").getValue("TABINDEX");
                
                
                //var recAvg = app.lookup("dsListChttWaitAvrg").getRow(0);    // 채팅평균대기시간_점수
                
                console.log("tabIndex : ", tabIndex);
                
                
                if (tabIndex == 12) {                    
                    // console.log("dsListChttWaitAvrg : ", app.lookup("dsListChttWaitAvrg").getRowDataRanged());
                    
                    // 채팅 평균 셋팅
                    if (app.lookup("dsListChttWaitAvrg").getRowCount() > 0) {
                        var recAvg = app.lookup("dsListChttWaitAvrg").getRow(0);                        
                        
                        app.lookup("comFormTitle11").title="전체 평균 만족도 : " + recAvg.getValue("AVRG_SCORE") + "점";
                        app.lookup("comFormTitle13").title="평균채팅대기시간 : " + recAvg.getValue("AVRG_HR") + "분";
                    }                                                            
                    setChttList();
                }else{
                    
                    var AvgrScore = "(평균만족도 : 0 점)";
                    
                    // 평균 데이터 정상 조회 시 셋팅                                        
                    if (app.lookup("dsSuryScoreStatsAvgrList").getRowCount() > 0) {                        
                        var voSuryScoreStatsAvgr    = app.lookup("dsSuryScoreStatsAvgrList").getRow(0);
                        AvgrScore                   = "(평균만족도 : " + voSuryScoreStatsAvgr.getValue("SURY_SCORE_AVGR") + "점)";                                                
                    }  
                    
                    if (tabIndex == 1) {
                        app.lookup("comstatstitle1").title   = AvgrScore;
                    }else if (tabIndex == 2) {
                        app.lookup("comstatstitle2").title   = "1. 상담자의 답변이 원활했나요? " + AvgrScore;
                    }else if (tabIndex == 3) {
                        app.lookup("comstatstitle3").title   = "2. 상담자는 나를 반갑게 맞이해주었나요? " + AvgrScore;
                    }else if (tabIndex == 4) {
                        app.lookup("comstatstitle4").title   = "3. 상담자는 내 고민을 정확하게 파악하였나요? " + AvgrScore;
                    }else if (tabIndex == 5) {
                        app.lookup("comstatstitle5").title   = "4. 상담자는 알기 쉽게 설명해주었나요? " + AvgrScore;
                    }else if (tabIndex == 6) {
                        app.lookup("comstatstitle6").title   = "5. 상담자는 나의 고민을 해결하는데 필요한 정보를 주었나요? " + AvgrScore;
                    }else if (tabIndex == 7) {
                        app.lookup("comstatstitle7").title   = "6. 상담을 통해 앞으로 내가 어떻게 해야 할지 도움을 받을 수 있었나요? " + AvgrScore;
                    }else if (tabIndex == 8) {
                        app.lookup("comstatstitle8").title   = "7. 상담자가 내 감정을 이해해주었나요? " + AvgrScore;
                    }else if (tabIndex == 9) {
                        app.lookup("comstatstitle9").title   = "8. 상담자가 나를 관심 있게 대해주었나요? " + AvgrScore;
                    }else if (tabIndex == 10) {
                        app.lookup("comstatstitle10").title  = "9. 오늘 경험한 상담은 전반적으로 만족스러웠나요? " + AvgrScore;
                    }else if (tabIndex == 11) {
                        app.lookup("comstatstitle11").title  = "10. 나와 비슷한 문제를 갖고 있는 친구가 있다면 청소년사이버상담센터에서 상담을 받도록 소개 할 마음이 있나요? " + AvgrScore;
                    }                                                                          
                }
                                
                util.Control.redraw(app, ["grp99", "grp2", "grp3", "grp5", "grp7", "grp10", "grp11", "grp12", "grp13", "grp14", "grp15", "grp25"]);                
                
                
                /*
                var rec = app.lookup("dsListAll").getRow(0);
                if(rec !=null){
                    app.lookup("comFormTitle1").title="(평균만족도 : " + rec.getValue("AVG") + "점)";
                }
                
                var rec1 = app.lookup("dsList1").getRow(0);
                if(rec1 !=null){
                    app.lookup("comFormTitle2").title="1. 사이버상담(게시판상담, 채팅상담)서비스는 만족스러웠다. (평균만족도:" + rec1.getValue("AVG") + "점)";
                }
                                     
                var rec2 = app.lookup("dsList2").getRow(0);
                if(rec2 !=null){
                    app.lookup("comFormTitle3").title="(2. 사이버상담은 나의 고민을 해결하는데 필요한 정보를 주었다. (평균만족도: " + rec2.getValue("AVG") + "점)";
                }
                   
                var rec3 = app.lookup("dsList3").getRow(0);
                if(rec3 !=null){
                    app.lookup("comFormTitle4").title="(3. 상담자는 상담내용에 대해 알기 쉽게 설명을 하였다. (평균만족도 " + re3c.getValue("AVG") + "점)";
                }
                   
                var rec4 = app.lookup("dsList4").getRow(0);
                if(rec4 !=null){
                    app.lookup("comFormTitle5").title="(4. 상담자는 나를 편안하게 맞이하였다. (평균만족도: " + rec4.getValue("AVG") + "점)";
                }
                   
                var rec5 = app.lookup("dsList5").getRow(0);
                if(rec5 !=null){
                    app.lookup("comFormTitle6").title="(5. 상담자는 상담 연결이 원활할수 있도록 반응하였다. (평균만족도: " + rec5.getValue("AVG") + "점)";
                }
                                    
                var rec6 = app.lookup("dsList6").getRow(0);
                if(rec6 !=null){                     
                    app.lookup("comFormTitle7").title="(6. 상담자는 성의있게 상담을 진행하였다. (평균만족도: " + rec6.getValue("AVG") + "점)";
                }
                   
                var rec7 = app.lookup("dsList7").getRow(0);
                if(rec7 !=null){    
                    app.lookup("comFormTitle8").title="(7. 상담자는 편안하게 상담을 마무리 하였다. (평균만족도: " + rec7.getValue("AVG") + "점)";
                }
                                    
                var rec8 = app.lookup("dsList8").getRow(0);
                if(rec8 !=null){
                    app.lookup("comFormTitle9").title="(8. 사이버상담(게시판상담, 채팅상담) 메뉴 이용이 편리하다. (평균만족도: " + rec8.getValue("AVG") + "점)";
                }
                                    
                var recAvg = app.lookup("dsListChatWaitAvg").getRow(0);
                if(recAvg !=null){ 
                    app.lookup("comFormTitle10").title="(9. 평균채팅대기시간 : " + recAvg.getValue("AVG") + "점)";
                }
                 
                var dsListChatWait = app.lookup("dsListChatWait");
                var grp15 = app.lookup("grp15");
                var childCnt = grp15.getChildrenCount();
                for( var i=childCnt-1; i > 0; i--) {
                    var childControl = grp15.getLastChild();
                    grp15.removeChild(childControl);
                }
                childCnt = dsListChatWait.getRowCount();
                for( var i=0; i < childCnt; i++) {
                    var rec = app.lookup("dsListChatWait").getRow(i);
                
                var group_2 = new cpr.controls.Container("grpChild");
                // Layout
                var formLayout_1 = new cpr.controls.layouts.FormLayout();
                formLayout_1.scrollable = false;
                formLayout_1.topMargin = "0px";
                formLayout_1.rightMargin = "0px";
                formLayout_1.bottomMargin = "0px";
                formLayout_1.leftMargin = "0px";
                formLayout_1.horizontalSpacing = "0px";
                formLayout_1.verticalSpacing = "0px";
                formLayout_1.setColumns(["1fr"]);
                formLayout_1.setRows(["25px", "1fr"]);
                formLayout_1.setUseRowShade(0, true);
                group_2.setLayout(formLayout_1);
                (function(container) {
                    var output_1 = new cpr.controls.Output("opt1");
                output_1.value = rec.getValue("MIN")+"분";
                output_1.style.setClasses(["label"]);
                output_1.style.css({
                    "text-align": "center"
                });
                container.addChild(output_1, {
                    "colIndex": 0,
                "rowIndex": 0
                });
                var output_2 = new cpr.controls.Output("opt2");
                output_2.value = rec.getValue("MCOUNT")+"건";
                output_2.style.css({
                    "text-align": "center"
                });
                container.addChild(output_2, {
                    "colIndex": 0,
                "rowIndex": 1,
                "colSpan": 1,
                "rowSpan": 1
                    });
                })(group_2);
                grp15.addChild(group_2, {
                    "width": "100px",
                "height": "50px"
                    });
                }
                util.Tab.setSelectedTabItemById(app, "tab1", 1);
                util.Tab.setSelectedTabItemById(app, "tab1", psStatus);
                */
                
            }
        }
    });
}
/**
 * 데이터 저장 서브미션 호출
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
 * 채팅 테이블 셋팅
 */
function setChttList(){
    var dsListChatWait = app.lookup("dsListChttWaitNocs");
    var grp15 = app.lookup("grp31");
    var childCnt = grp15.getChildrenCount();
    
    for( var i=childCnt-1; i > 0; i--) {
        var childControl = grp15.getLastChild();
        grp15.removeChild(childControl);
    }
    
    childCnt = dsListChatWait.getRowCount();
    for( var i=0; i < childCnt; i++) {
        var rec = dsListChatWait.getRow(i);
                
                var group_2 = new cpr.controls.Container("grpChild");
                // Layout
                var formLayout_1 = new cpr.controls.layouts.FormLayout();
                formLayout_1.scrollable = false;
                formLayout_1.topMargin = "0px";
                formLayout_1.rightMargin = "0px";
                formLayout_1.bottomMargin = "0px";
                formLayout_1.leftMargin = "0px";
                formLayout_1.horizontalSpacing = "0px";
                formLayout_1.verticalSpacing = "0px";
                formLayout_1.setColumns(["1fr"]);
                formLayout_1.setRows(["25px", "1fr"]);
                formLayout_1.setUseRowShade(0, true);
                group_2.setLayout(formLayout_1);
                (function(container) {
                    var output_1 = new cpr.controls.Output("opt1");
                output_1.value = rec.getValue("RSPNS_CN")+"분";
                output_1.style.setClasses(["label"]);
                output_1.style.css({
                    "text-align": "center"
                });
                container.addChild(output_1, {
                    "colIndex": 0,
                "rowIndex": 0
                });
                var output_2 = new cpr.controls.Output("opt2");
                output_2.value = rec.getValue("MCOUNT")+"건";
                output_2.style.css({
                    "text-align": "center"
                });
                container.addChild(output_2, {
                    "colIndex": 0,
                "rowIndex": 1,
                "colSpan": 1,
                "rowSpan": 1
                    });
                })(group_2);
                grp15.addChild(group_2, {
                    "width": "100px",
                "height": "50px"
                    });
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
	
    // 화면 구성시 필요한 데이터 조회
  
    app.lookup("cmnDaterangePickerConDate").startDate = moment().format("YYYYMM01");
    app.lookup("cmnDaterangePickerConDate").endDate   = moment().format("YYYYMMDD");

    util.Submit.send(app, "subOnload", function(){
        
        //console.log("dsSrvyStatsSeCd : ", app.lookup("dsSrvyStatsSeCd").getRowDataRanged());
        //console.log("dsSxdcSeCd : ", app.lookup("dsSxdcSeCd").getRowDataRanged());
        //console.log("dsProbmSttsLclasSeCd : ", app.lookup("dsProbmSttsLclasSeCd").getRowDataRanged());
        
        //app.lookup("rdbGender").selectItem(0);
        app.lookup("cmbArea").selectItem(0);
        app.lookup("cmbArea2").selectItem(0);
        doList();
    });   
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    var oTabIdex = util.Tab.getSelectedId(app, "tab1");
    
    console.log("oTabIdex search : ", oTabIdex);

    doList(oTabIdex); // 조회
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
        
    util.DataMap.reset(app, "dmSearch");
    app.lookup("cmnDaterangePickerConDate").startDate = moment().format("YYYYMM01");
    app.lookup("cmnDaterangePickerConDate").endDate   = moment().format("YYYYMMDD");
    
    util.DataSet.clear(app,  "dsListAll");
    util.DataSet.clear(app,  "dsList1");
    util.DataSet.clear(app,  "dsList2");
    util.DataSet.clear(app,  "dsList3");
    util.DataSet.clear(app,  "dsList4");
    util.DataSet.clear(app,  "dsList5");
    util.DataSet.clear(app,  "dsList6");
    util.DataSet.clear(app,  "dsList7");
    util.DataSet.clear(app,  "dsList8");
    util.DataSet.clear(app,  "dsList7");
    
    util.Control.redraw(app, "grpSearch");

}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
  
    util.DataMap.reset(app, "dmSearch");
    app.lookup("dmSearch").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmSearch").setValue("endDate", moment().format("YYYYMMDD"));
    util.Control.redraw(app, "grpSearch");

    
//    app.lookup("cmnDaterangePickerConDate").startDate = moment().format("YYYYMM01");
//    app.lookup("cmnDaterangePickerConDate").endDate   = moment().format("YYYYMMDD");

//    app.lookup("rdbMember").selectItem(0);
//    app.lookup("rdbGender").selectItem(0);
//    app.lookup("cmbArea").selectItem(0);
//    app.lookup("cmbArea2").selectItem(0);
 
//    doList();     
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbAreaSelectionChange(e){
    var cmbArea = e.control;
    
    var type1Value  =  app.lookup("cmbArea").value;
    
    if(type1Value == 24){
        util.Control.setReadOnly(app, true, "cmbArea2");
        app.lookup("cmbArea2").selectItem(0);
    }else{
        util.Control.setReadOnly(app, false, "cmbArea2");
    }
    util.Control.redraw(app, "grpSearch"); 
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e){
    var tab1 = e.control;
    
    var oTabIdex = util.Tab.getSelectedId(app, "tab1");
    
    console.log("oTabIdex 000:", oTabIdex);

    doList(oTabIdex); // 조회
}