/************************************************
 * @파일명 : oneGridFreeForm.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 1. 5. 오후 3:16:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-20
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                          // 오늘일자
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)

var inqButton     = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");        //조회버튼사용여부
var dtlInqButton  = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN");    //상세버튼사용여부
var regButton     = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");        //등록버튼사용여부
var mdfcnButton   = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");      //수정버튼사용여부
var delButton     = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");        //삭제버튼사용여부
var mngButton     = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");        //관리버튼사용여부

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    var dmSearch = app.lookup("dmSearch");    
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
}

/**
 * 저장 서브미션 호출
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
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
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        
        if (pbSuccess) {
            
            // 조회 버튼 클릭                       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("UNT_TASKWK_SE_CD", "U03"); // 단위업무구분코드
    dmSearch.setValue( "START_DATE", DateUtil.addDate(vsToday, -30));
    dmSearch.setValue( "END_DATE"   , vsToday);
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", search)) return false;
    
    search();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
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
    var nidx = grdList.getSelectedRow().getIndex();
    var dsList = app.lookup("dsList");
    var srtDt = dsList.getValue(nidx, "SRVC_PVSN_BGNG_YMD");
    var endDt = dsList.getValue(nidx, "SRVC_PVSN_END_YMD");
    if(ValueUtil.fixNumber(endDt) - ValueUtil.fixNumber(srtDt) > 9999){
        util.Msg.alert(app, "서비스제공기간이 1년 초과인 경우\n'집단서비스상세'정보를 입력 하실 수 없습니다.");
        return;
    } 
    var vnRowData = grdList.getSelectedRow().getRowData();
    var modyYn = "N"
    if(regButton == "Y" || mdfcnButton == "Y"){ // 등록 또는 수정 권한이 있으면 수정 가능
        modyYn = "Y";
    }
    util.openMainMenu(app, "app/drmgs/cas/drmgsCasGrExcnDetail.clx", "서비스집단제공 - 상세", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData,
                    "mdfcnButton" : modyYn // 수정권한
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData,
                "mdfcnButton" : modyYn // 수정권한
            });
        }
    });
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onSipb_CONSTT_INST_NOSearch(e){
    var csiRsfrInstNo = e.control;
    var detailUrl      = "app/itgcms/syscmmn/popup/ResrceOrganizationView";
    var detailTitle    = "자원제공주체 조회"; //자원에서 기관조회 팝업 오픈시 타이틀 변경
    var vsInstTypeSeCd  = "";              // 기관유형구분
    var vsInstNm        = app.lookup("dmSearch").getValue("RSFR_INST_NM");    // 자원제공주체명
    var voInitValue     = {"INST_TYPE_SE_CD" : vsInstTypeSeCd
                          ,"LINK_UNT_TASKWK_SE_CD" : "U03"
                          ,"INST_NM"         : vsInstNm};
                          

    util.Dialog.open(app, detailUrl, detailTitle, 1200, 600, function(e) {
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            app.lookup("dmSearch").setValue("RSFR_INST_NO", voReturnVal.getValue("INST_NO"));   // 자원제공주체번호
            app.lookup("dmSearch").setValue("RSFR_INST_NM", voReturnVal.getValue("INST_NM"));   // 자원제공주체명

            util.Control.redraw(app, "grpSearch");
        }
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var comBtnSearch1 = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    var dmSearch = app.lookup("dmSearch");
    dmSearch.clear();
    dmSearch.setValue( "START_DATE", DateUtil.addDate(vsToday, -30));
    dmSearch.setValue( "END_DATE"   , vsToday);
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", util.Auth.getMenuInfo(app, "UNT_TASKWK_SE_CD"));
    util.Control.redraw(app, "grpSearch");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}
