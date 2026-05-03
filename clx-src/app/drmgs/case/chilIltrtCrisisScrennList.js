/************************************************
 * @파일명 : caseInqList.js
 * @프로그램명 :  
 * @작성자 : You.Chi.Hoon
 * @작성일자: 2022. 5. 20. 오후 3:16:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

var userId        = util.Auth.getUserInfo(app, "USER_ID");                                      // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                                      // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");                              // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var instType      = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");  //기관유형

var dtlInqButton  = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN");    //상세버튼사용여부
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
            util.Control.redraw(app, "grpData");
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                console.log(app.lookup("dsList").getRowDataRanged());
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            util.Control.setFocus(app, "ipb2");
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");

    voDsMap.setValue("START_DATE"      , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE"        , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);

    util.Control.redraw(app, "grpSearch");

    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {        
        if (pbSuccess) {
            voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);

            doList();
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){

    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");

    // 2.검색조건 등록일자 값 셋팅 ( 현재날짜 기준 from 현재날짜 기준 2주전 to 현재날짜)
    var voDsMap = app.lookup("dmSearch");

    voDsMap.setValue("START_DATE"      , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE"        , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);

    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4. 이전검색 그리드 데이터셋 클리어
    //util.DataSet.clear(app, "dsList");
    //app.lookup("comGridTitle").setAppProperty("rowCount", 0);

    //util.Control.setFocus(app, "ipb2");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick( /* cpr.events.CGridMouseEvent */ e) {
    // 2023-02-21 권한에 따른 이벤트 처리
    if(dtlInqButton != "Y"){ // 상세보기 권한 없음
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;
    }
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    var initValue = grdList.getSelectedRow().getRowData();
    console.log("initValue = ", initValue);
    util.Dialog.open(app, "app/drmgs/case/chilIltrtCrisisScrennPopup", "아동학대 위기스크리닝", 940, 460
    , function(e){
        //doList();
    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){

    doList();
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb2Search(e){
    var sipb2 = e.control;
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwkSeCd };     
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명            
        }

        util.Control.redraw(app, "grpSearch");
    }, initValue);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    var sipb2 = e.control;
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("INST_NO", ""); //담당기관번호
    dmSearch.setValue("INST_NM", ""); //담당기관명  
}

