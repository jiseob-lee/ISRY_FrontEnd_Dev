/************************************************
 * @파일명 : oneGridFreeForm.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 1. 5. 오후 3:16:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util          = createCommonUtil();
var vsSysMenuNo   = app.getRootAppInstance().lookup("cmbUserWork").value;   // 시스템메뉴번호
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYY");      // 오늘일자(YYYY)

var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
//var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무
var msCrudType    = "READ"; // step에 따른 탭 상태

var inqButton     = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");        //조회버튼사용여부
var dtlInqButton  = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN");    //상세버튼사용여부
var regButton     = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");        //등록버튼사용여부
var mdfcnButton   = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");      //수정버튼사용여부
var delButton     = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");        //삭제버튼사용여부
var mngButton     = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");        //관리버튼사용여부
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
//    console.log("doList 함수 실행");
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
    util.Control.redraw(app, "grdList");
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
    
    var VoDsMap = app.lookup("dmSearch");
    VoDsMap.setValue("BIZ_YR"          , vsToday);
    VoDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);

    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {

            // 조회 버튼 클릭                       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {

    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", search)) return false;

    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;

    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {

    var VoDsMap = app.lookup("dmSearch");

    VoDsMap.reset();

    util.Control.redraw(app, "grpSearch");
    util.DataSet.clear(app, "dsExcnSrvcBizClList");
    VoDsMap.setValue("BIZ_YR"          , vsToday);
    VoDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);

}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick( /* cpr.events.CGridMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    if(dtlInqButton != "Y"){ // 상세보기 권한 없음
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;
    }
    var grdList = e.control;
    
    var vnRowData     = grdList.getSelectedRow().getRowData();

    util.openMainMenu(app, "app/itgcm/crtrinfo/resrce/excnSrvcBizInsert", "실행서비스사업 상세", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "READ",
                "data": vnRowData
            });
        }
    });
}

/*
 * "자원제공서비스관리 등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    util.openMainMenu(app, "app/itgcm/crtrinfo/resrce/excnSrvcBizInsert", "실행서비스사업 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){

    var group = e.control;

    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}
