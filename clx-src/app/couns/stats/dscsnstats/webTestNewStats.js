/************************************************
 * @파일명 : webTestOldStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 24. 오전 8:29:39
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 13. Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsRlsYnAll = "";
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    // 조회 서브미션 호출
    util.Submit.send(app, "subWebTrlInspKndList", function(pbSuccess){
        if(pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
            
            var grdList = app.lookup("grdList");
            grdList.selectRows(0);
            
            grdkndListCellClick();      
        }
    });
    
}

/**
 * 상세 데이터 조회
 */
function doDetailList(){
   
   util.Submit.send(app, "subWebTrlInspResultDetail", function(pbSuccess){
       if(pbSuccess) {
           
           util.Control.redraw(app, "grpDetail");
           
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
    
    var dmSearch = app.lookup("dmSearch");
	
    dmSearch.setValue("START_DT", moment().format("YYYY0101"));
    dmSearch.setValue("END_DT", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, "grpSearch");
    
    doList();
//	util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
    var btnSearch = e.control;
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.reset();
    dmSearch.setValue("START_DT", moment().format("YYYY0101"));
    dmSearch.setValue("END_DT", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 각 검사종류코드에 따른 적합한 그리드를 보여주기 위한 grpPreconList visible 처리
 * @param : group의 row 값
 */
function grpPreconRowVisible(row) {
    
    var vcGrpPrecon = app.lookup("grpPreconList");
    var vcGrpLayout = vcGrpPrecon.getLayout();
    var vcGrpChildCount = vcGrpPrecon.getChildrenCount();
    
    console.log(vcGrpChildCount);
    
    for (var i = 0; i < vcGrpChildCount; i++) {
        if (i == row) {
            vcGrpLayout.setRowVisible(i, true);
        } else {
            vcGrpLayout.setRowVisible(i, false);
        }
    }
}

/*
 * 각 검사종류코드에 따른 적합한 그리드를 보여주기 위한 grpResultList visible 처리
 * @param : group의 row 값
 */
function grpResultRowVisible(row){
    
    var vcGrpResult = app.lookup("grpResultList");
    var vcGrpLayout = vcGrpResult.getLayout();
    var vcGrpChildCount = vcGrpResult.getChildrenCount();
    
    console.log(vcGrpChildCount);
    
    for (var i = 0; i < vcGrpChildCount; i++) {
        if (i == row) {
            vcGrpLayout.setRowVisible(i, true);
        } else {
            vcGrpLayout.setRowVisible(i, false);
        }
    }
    
}

/*
 * 요인/비문제/문제/가벼움/위험/고위험/합계 그리드가 호출될 때,
 * 각 검사종류코드에 따른 필요없는 column visible = false 처리
 */
function grid104ColumnVisible(trlInspNo){
    
    var grd104 = app.lookup("grd104");
    var colCnt = grd104.columnCount;
    var visibleIsFalse = [];
    
    for (var i=0; i < colCnt; i++) {
        grd104.columnVisible(i, true);
    }
    
    if(trlInspNo == "36") {
        grd104.columnVisible(2, false);
        grd104.columnVisible(3, false);
    } else if (trlInspNo == "48") {
        grd104.columnVisible(2, false);
        grd104.columnVisible(3, false);
        grd104.columnVisible(4, false);
    } else if (trlInspNo == "52") {
        grd104.columnVisible(3, false);
        grd104.columnVisible(4, false);
        grd104.columnVisible(5, false);
    } else if (trlInspNo == "53") {
        grd104.columnVisible(2, false);
    } else {
        
    }
}

function grdkndListCellClick(){
    var grdList = app.lookup("grdList");
    var getIndex = grdList.getSelectedRow().getIndex(); 
    
    var dmSearch = app.lookup("dmSearch");
    var vsWebTrlInspKndList = app.lookup("dsWebTrlInspKndList");
    var vcFormTitle1 = app.lookup("comFormTitle1");
    var vcStatsTitle2 = app.lookup("comstatstitle2");
    var vcStatsTitle3 = app.lookup("comstatstitle3");
    var vcStatsTitle4 = app.lookup("comstatstitle4");
    var vcStatsTitle5 = app.lookup("comstatstitle5");
    var vcStatsTitle6 = app.lookup("comstatstitle6");
    var vcFormTitle2 = app.lookup("comFormTitle2");
    var vcStatsTitle7 = app.lookup("comstatstitle7");
    var vcStatsTitle8 = app.lookup("comstatstitle8");
    var vcStatsTitle9 = app.lookup("comstatstitle9");
    var vcStatsTitle10 = app.lookup("comstatstitle10");
    var vcStatsTitle11 = app.lookup("comstatstitle11");
    var vcStatsTitle12 = app.lookup("comstatstitle12");
    var vcStatsTitle13 = app.lookup("comstatstitle13");
    var vcStatsTitle14 = app.lookup("comstatstitle14");
    
    var vcPreconListLayout = app.lookup("grpPreconList").getLayout();
    var vcResultListLayout = app.lookup("grpResultList").getLayout();
    
    var selectedTrlInspNo = vsWebTrlInspKndList.getValue(getIndex, "TRL_MLSFC_CD");
    var selectedTrlInspNm = vsWebTrlInspKndList.getValue(getIndex, "TRL_MLSFC_NM");
    dmSearch.setValue("WEPOS_MLSFC_SN", selectedTrlInspNo);
    
    vcFormTitle2.title = selectedTrlInspNm + " 검사결과";
    
    console.log("심리검사종류 번호 ::: " + dmSearch.getValue("WEPOS_MLSFC_SN"));
    
    /*
     * 요인/하/중/상/합계
     * ▷ 11: 대인관계고민 | 12: 대인관계원인 | 16 : 대학생 연인관계 유형 | 21 : 진로고민영역 | 22 : 진로문제원인 | 23 : 학업고민영역 | 24 : 학업문제원인 |
     *    41 : 일반성격 | 45 : 스트레스 경험 | 46 : 화내기 유형 | 47 : 삶의 관점척도 | 51 : 어머니의 양육효능감
     */
    if (selectedTrlInspNo == "11" || selectedTrlInspNo == "12" || selectedTrlInspNo == "16" || selectedTrlInspNo == "21" || selectedTrlInspNo == "22" || selectedTrlInspNo == "23"
         || selectedTrlInspNo == "24" || selectedTrlInspNo == "41" || selectedTrlInspNo == "45" || selectedTrlInspNo == "46" || selectedTrlInspNo == "47" || selectedTrlInspNo == "51") {
        vcStatsTitle2.title = selectedTrlInspNm + " 검사결과현황";
        grpPreconRowVisible(1);
        
    // 요인/최하/하/중하/중/중상/상하/상/최상/합계 ▷ 43 : 정서안정성
    } else if (selectedTrlInspNo == "43") {
        vcStatsTitle3.title = selectedTrlInspNm + " 검사결과현황";
        grpPreconRowVisible(2);
        
    // 요인/일반사용자군/주의사용자군/위험사용자군/합계 ▷ 31 : 청소년 인터넷중독 자가진단 | 32 : 청소년 인터넷중독 관찰자 | 33 : 유아동 인터넷중독 관찰자 | 34 : 청소년 스마트폰중독 자가진단 | 35 : 유아동 스마트폰중독 관찰자
    } else if (selectedTrlInspNo == "31" || selectedTrlInspNo == "32" || selectedTrlInspNo == "33" || selectedTrlInspNo == "34"
                 || selectedTrlInspNo == "35") {
        vcStatsTitle4.title = selectedTrlInspNm + " 검사결과현황";
        grpPreconRowVisible(3);
        
    // 요인/비문제/문제/가벼움/위험/고위험/합계 ▷ 36 : 청소년 도박문제 선별검사 | 48 : 사회 불안 검사 | 52 : 부모용 ADHD 검사 | 53 : 우울증
    } else if (selectedTrlInspNo == "36" || selectedTrlInspNo == "48" || selectedTrlInspNo == "52" || selectedTrlInspNo == "53") {
        vcStatsTitle5.title = selectedTrlInspNm + " 검사결과현황";
        grid104ColumnVisible(selectedTrlInspNo);
        grpPreconRowVisible(4);
        
    // 요인/가장낮음/낮음/중간낮음/중간/중간높음/다소높음/높음/가장높음/합계 ▷ 25 : 진로지향성검사
    } else if (selectedTrlInspNo == "25") {
        vcStatsTitle6.title = selectedTrlInspNm + " 검사결과현황";
        grpPreconRowVisible(5);
        
    } else {
        vcFormTitle1.title = selectedTrlInspNm + " 검사결과현황";
        grpPreconRowVisible(0);
    }
    
    // no/아이디/실시일시/T점수(Output[NM : Score])/결과 ▷ 11 : 대인관계고민 | 12 : 대인관계원인
    if (selectedTrlInspNo == "11" || selectedTrlInspNo == "12") {
        vcStatsTitle7.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(1);
        
    // no/아이디/실시일시/T점수(Snippet)/결과 ▷ 21 : 진로고민영역 | 22 : 진로문제원인 | 23 : 학업고민영역 | 24 : 학업문제원인 | 410 : 일반화된 불안검사
    } else if (selectedTrlInspNo == "21" || selectedTrlInspNo == "22" || selectedTrlInspNo == "23" || selectedTrlInspNo == "24" || selectedTrlInspNo == "410"){
        vcStatsTitle8.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(2);
        
    // no/아이디/실시일시/T점수(Output[Score 점])/결과 ▷ 25 : 진로지향성검사 | 48 : 사회불안검사 | 52 : 부모용 ADHD 검사 | 53 : 우울증
    } else if (selectedTrlInspNo == "25" || selectedTrlInspNo == "48" || selectedTrlInspNo == "52" || selectedTrlInspNo == "53"){
        vcStatsTitle9.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(3);
        
    // no/아이디/실시일시/학교/성별/T점수(Output[Score 점])/결과 ▷ 43 : 정서안정성
    } else if (selectedTrlInspNo == "43") {
        vcStatsTitle10.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(4);
        
    // no/아이디/실시일시/원점수/결과 ▷ 16 : 대학생 연인관계 유형 | 41 : 일반성격 | 46 : 화내기 유형 | 51 : 어머니의 양육효능감
    } else if (selectedTrlInspNo == "16" ||selectedTrlInspNo == "41" || selectedTrlInspNo == "46" || selectedTrlInspNo == "51"){
        vcStatsTitle11.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(5);
        
    // no/아이디/실시일시/원점수/결과 ▷ 36 : 청소년 도박문제 선별검사 | 45 : 스트레스 경험
    } else if (selectedTrlInspNo == "36" || selectedTrlInspNo == "45") {
        vcStatsTitle12.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(6);
        
    // no/아이디/실시일시/학교/원점수/결과 ▷ 31 : 청소년 인터넷중독 자가진단 | 32 : 청소년 인터넷중독 관찰자 | 33 : 유아동 인터넷중독 관찰자 | 34 : 청소년 스마트폰중독 자가진단 | 35 : 유아동 스마트폰중독 관찰자
    } else if (selectedTrlInspNo == "31" || selectedTrlInspNo == "32" || selectedTrlInspNo == "33" || selectedTrlInspNo == "34" || selectedTrlInspNo == "35") {
        
        if (selectedTrlInspNo == "33" || selectedTrlInspNo == "35") {
            app.lookup("grdUscore3").columnVisible(2, false);
        } else {
            app.lookup("grdUscore3").columnVisible(2, true);
        }
        
        vcStatsTitle13.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(7);
        
    // no/아이디/실시일시/성별/원점수/결과 ▷ 47 : 삶의 관점척도
    } else if (selectedTrlInspNo == "47") {
        vcStatsTitle14.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(8);
        
    } else {
        vcFormTitle2.title = selectedTrlInspNm + " 검사결과";
        grpResultRowVisible(0);
    }
    
    util.Control.redraw(app, "grpDetail");
    
    doDetailList();
}

/*
 * 그리드에서 before-selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택되기 전에 발생하는 이벤트.
 */
function onGrdListBeforeSelectionChange(e){
    var grdList = e.control;
    
    var vsWebTrlInspKndList = app.lookup("dsWebTrlInspKndList");
    
    var selectedTrlInspNo = vsWebTrlInspKndList.getValue(e.newSelection, "TRL_MLSFC_CD");
    var selectedTrlInspNm = vsWebTrlInspKndList.getValue(e.newSelection, "TRL_MLSFC_NM");
    
    if (selectedTrlInspNo == "26" || selectedTrlInspNo == "410") {
        
        util.Msg.alert(app, selectedTrlInspNm + "는 추후 개발 예정입니다.\n자세한 사항은 관리자에게 문의하세요.", null, null, "안내");
        
        return false;
    }
}
