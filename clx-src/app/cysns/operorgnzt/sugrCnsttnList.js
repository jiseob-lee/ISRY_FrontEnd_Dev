/************************************************
 * @파일명 : jindan001.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2021. 12. 6. 오전 10:15:31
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
                var cmbCmitSe = app.lookup("cmbInstSe");
                cmbCmitSe.focus();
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
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btnInsert");
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            var cmitSe = app.lookup("cmbInstSe");  //위원회구분
            cmitSe.value = "";
            
            util.DataMap.setValue(app, "dmListParam", "BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
            util.DataMap.setValue(app, "dmListParam", "END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
            
            app.lookup("rdbNowActvtYn").value ="Y";
            
            util.Control.redraw(app, "grpSearch");
            
            // 조회 버튼 클릭                       
           util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            
        }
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

    app.lookup("cmbInstSe").value = "";  //위원회구분
    app.lookup("rdbNowActvtYn").value = ""; //현재활동여부
    app.lookup("ipbEntrstPicNm").value = ""; //위원성명
  
    // 2.검색조건 등록일자 값 셋팅 
    var fromDate = moment().startOf("year").format("YYYYMMDD");
    var toDate = moment().format("YYYYMMDD");
    
    util.DataMap.setValue(app, "dmListParam", "BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmListParam", "END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4.조회 버튼 클릭                       
   util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");    
   
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var btnSearchDtl = e.control;
    
    var rowData = app.lookup("grdList").getSelectedRow().getRowData();
    
    var initValue = {
        type : "READ",
        data : rowData
    };
    
    util.Dialog.open(app, "app/cysns/operorgnzt/sugrCnsttnManage", "지원단 구성 상세내용", 960, 393, function(){
        doList("save")
    }, initValue);
    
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
 * "신규등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick(e){
    var btnInsert = e.control;

    var initValue = {
        type : "CREATE"
    };
    
    util.Dialog.open(app, "app/cysns/operorgnzt/sugrCnsttnManage", "지원단 구성 등록", 960, 393, function(){
        doList("save")
    }, initValue);
    
}
