/************************************************
 * @파일명 : srvcGrPvsnPlanList.js
 * @프로그램명 :  
 * @작성자 : Lee.Jun.Yeong
 * @작성일자: 2022. 6. 28. 오전 9:16:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.10. Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                                                         // 오늘일자
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

//사용자 권한 시스템
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

//var sSrvcExcnBizChcPsbltyYn = "N"; //서비스실행사업선택가능여부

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
function doList() {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {

            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");

            util.Control.setFocus(app, "ipbPvsnResrceNm");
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
    
    //계획수립일자 날짜 초기설정
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("PLAN_FNDNG_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("PLAN_FNDNG_END_YMD" , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    voDsMap.setValue("UNT_TASKWK_SE_CD"   , untTaskwkSeCd);
    
    // 2023-02-21 권한에 따른 버튼 visible 처리
    if(regButton != "Y"){ // 등록 권한 없음
        app.lookup("btnInsert").visible = false;
    }
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {

            //서비스사업실행선택가능여부 셋팅
//            var dsUntTaskwkSeCd = app.lookup("dsUntTaskwkSeCd");
//            if(dsUntTaskwkSeCd.findFirstRow("CMMNS_CD_VALUE == '" + untTaskwkSeCd + "'") != null) {
//                var rIdx                = dsUntTaskwkSeCd.findFirstRow("CMMNS_CD_VALUE == '" + untTaskwkSeCd + "'").getIndex();
//                sSrvcExcnBizChcPsbltyYn = dsUntTaskwkSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE3"); //서비스사업실행선택가능여부    
//            }
//
//            if(sSrvcExcnBizChcPsbltyYn == "Y") {
//                util.Control.setVisible(app, true, "grp16");
//                util.Grid.showColumn(app, "grdSrvcGrPvsnPlanList", "SRVC_EXCN_BIZ_NM");
//            }

            util.Control.redraw(app, "grpSearch");

            // 조회 버튼 클릭
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onIpbRsfrInstNmSearch(e){
    
    var voInitValue = { "INST_TYPE_SE_CD"       : ""
                       ,"LINK_UNT_TASKWK_SE_CD" : untTaskwkSeCd };

    //자원제공주체 조회
    //util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/ResrceOrganizationView", "자원제공주체 조회", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");

            dmSearch.setValue("RSFR_INST_NO", voReturnVal.getValue("INST_NO"));   //담당기관번호
            dmSearch.setValue("RSFR_INST_NM", voReturnVal.getValue("INST_NM"));   //담당기관명

            util.Control.redraw(app, "grpSearch");
        }
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search( /* cpr.events.CUIEvent */ e) {

    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdSrvcGrPvsnPlanList", "CRM", search)) return false;

    search();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear( /* cpr.events.CMouseEvent */ e) {

    util.DataMap.reset(app, "dmSearch");

    util.DataMap.setValue(app, "dmSearch", "PLAN_FNDNG_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearch", "PLAN_FNDNG_END_YMD" , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD"   , untTaskwkSeCd);

    util.Control.setFocus(app, "ipbPvsnResrceNm");

    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    // 2023-02-21 권한에 따른 이벤트 처리
    if(dtlInqButton != "Y"){ // 상세보기 권한 없음
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;
    }
    
    var grdList = e.control;

    var vnRowData = grdList.getSelectedRow().getRowData();
    util.openMainMenu(app, "app/itgcm/casemng/case/srvcGrPvsnPlanInsert", "서비스집단제공계획 수정", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type"   : "READ",
                    "data"   : vnRowData,
                    "rtnVal" : function(){
                        doList();
                    }
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type"   : "READ",
                "data"   : vnRowData,
                "rtnVal" : function(){
                    doList();
                }
            });
        }
    });
}

/*
 * "서비스집단제공계획 등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick(e){

    var btnInsert = e.control;

    util.openMainMenu(app, "app/itgcm/casemng/case/srvcGrPvsnPlanInsert", "서비스집단제공계획 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type"   : "CREATE",
                    "rtnVal" : function(){
                        doList();
                    }
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type"   : "CREATE",
                "rtnVal" : function(){
                    doList();
                }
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
        onComBtnSearch1Search();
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
