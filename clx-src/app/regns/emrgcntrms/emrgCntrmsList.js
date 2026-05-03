/************************************************
 * @파일명 : jindan001.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2021. 12. 6. 오전 10:15:31
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-28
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
                var cbgSearch = app.lookup("cbgSearch");
                cbgSearch.focus();
            }
        }        
    });
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.DataMap.setValue(app, "dmListParam", "BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmListParam", "END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    util.Control.redraw(app, "grpSearch");
    
    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {

        // 조회 버튼 클릭                       
       util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        
    });
    
    
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;

    doList();
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
     
    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmListParam");

    // 2.검색조건 등록일자 값 셋팅 
    
    util.DataMap.setValue(app, "dmListParam", "BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmListParam", "END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4.조회 버튼 클릭                       
   util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}


/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbgSearchSelectionChange(e){
    var cbgSearch = e.control;

    if(ValueUtil.isNull(cbgSearch.value)){
        util.Control.setVisible(app, false, ["ipbSearch"]);  
        util.DataMap.setValue(app, "dmListParam", "SRCH_NM", "");
        util.Control.redraw(app, "grpSearch");
    } else {
        util.Control.setVisible(app, true, ["ipbSearch"]);   
    }

}

/*
 * 루트 컨테이너에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeydown(e){
    var group = e.control;

    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        // 조회 버튼 클릭 
       util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbEmrgLclasSelectionChange(e){
    
    var cmbEmrgLclas = e.control;

    var cmbEmrgMfsfc = app.lookup("cmbEmrgMfsfc");    /* 긴급대응사건중분류구분코드*/ 
    var cmbEmrgSclas = app.lookup("cmbEmrgSclas");    /* 긴급대응사건소분류구분코드*/

    cmbEmrgMfsfc.value = "";
    cmbEmrgSclas.value = "";

    cmbEmrgMfsfc.filterExp = "value == '' || value ^= '" + cmbEmrgLclas.value + "'";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbEmrgMfsfcSelectionChange(e){
    var cmbEmrgMfsfc = e.control;

    var cmbEmrgSclas = app.lookup("cmbEmrgSclas");    /* 긴급대응사건소분류구분코드*/

    cmbEmrgSclas.value = "";

    cmbEmrgSclas.filterExp = "value == '' || value ^= '" + cmbEmrgMfsfc.value + "'";
    
}
