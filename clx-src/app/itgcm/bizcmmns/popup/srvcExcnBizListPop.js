/************************************************
 * @파일명 : mettingPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 2. 8. 오후 3:08:32
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsSysMenuNo    = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsSysMonth     = moment(vdTodayDate).format("YYYYMM");                   // 당월
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)

var userId         = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm         = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts   = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", ""); // 단위업무
var untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var instNo         = util.Auth.getUserInfo(app, "INST_NO"); // 기관번호
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList() {

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
        } else {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
            //rowCntCheck(); // 검색 후 그리드 목록 1개 일시 검색된 row 호출 페이지로 return 후 창 닫기
        }
    });
}

/**
 *  검색 데이터 조회 후 리턴행 1개일시 해당 1개 로우데이터값 호출화면으로 return 후 팝업창 닫기
 */
function rowCntCheck(){

    var rowCnt          = util.Grid.getRowCount(app, "grdList");                     // 그리드의 로우 갯수 반환 
    var rowIdx          = util.Grid.getIndex(app,    "grdList");                        // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData   = util.Grid.getDataRow(app,  "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환

    // 그리도 검색 후 선택된 데이터 1개일시 해당로우 데이터값 호출화면으로 return    
    if(rowCnt == 1){

        console.log("rowCnt [ " + rowCnt + " ] ");        
        app.close(selectRowData);

    // 검색 데이터가 없을시 안내 Alert     
    }else if (rowCnt == 0){

        util.Msg.alert(app, "검색된 데이터가 없습니다.", null, null, "시군구 목록", null);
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

    var voInitValue = app.getHostProperty("initValue");
    var voDsMap = app.lookup("dmSearch");
    if(voInitValue){
        voDsMap.setValue("BIZ_YR"               , voInitValue["BIZ_YR"]);                      // 사업연도
        voDsMap.setValue("SRVC_BIZ_NO"          , voInitValue["SRVC_BIZ_NO"]);                 // 서비스사업번호 
        voDsMap.setValue("SRVC_EXCN_BIZ_NO"     , voInitValue["SRVC_EXCN_BIZ_NO"]);            // 서비스실행사업번호 
        voDsMap.setValue("BIZ_CL_SE_CD"         , voInitValue["BIZ_CL_SE_CD"]);                // 사업분류구분코드
        voDsMap.setValue("SRVC_BIZ_NM"          , voInitValue["SRVC_BIZ_NM"]);                 // 서비스사업명
        voDsMap.setValue("SRVC_EXCN_BIZ_NM"     , voInitValue["SRVC_EXCN_BIZ_NM"]);            // 서비스실행사업명
        voDsMap.setValue("INST_NO"              , instNo);                                     // 소속기관
        util.Control.redraw(app, "grpSearch");   // 검색그룹
    }

    //app.lookup("dmSearch").setValue("BIZ_YR", vsCurrentYear);
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    
    //감리 지적사항. 진행중인 건만 조회 되도록 수정
    voDsMap.setValue("ING_FNSH", "1");
    
    util.Control.redraw(app, "grpSearch");     

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnLoad", function() {});
    // 화면목록 호출
    doList();

}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    
    var rowIdx = util.Grid.getIndex(app, "grdList");    // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환

    app.close(selectRowData);
}

/*
 * "닫기" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){

    var btn3 = e.control;
    app.close();

}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){

    var btnSelect = e.control;

    var rowIdx = util.Grid.getIndex(app, "grdList");    // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환

    console.log(selectRowData);
    app.close(selectRowData);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){

    var comBtnSearch = e.control;
    doList();    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;

    app.lookup("dmSearch").reset();
    app.lookup("dmSearch").setValue("BIZ_YR", vsCurrentYear);
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD", untTaskwk);
    util.Control.redraw(app, "grpSearch");    
}