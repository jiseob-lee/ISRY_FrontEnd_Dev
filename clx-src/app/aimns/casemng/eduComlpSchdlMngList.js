/************************************************
 * @파일명 : caseInqList.js
 * @프로그램명 :  
 * @작성자 : You.Chi.Hoon
 * @작성일자: 2022. 5. 20. 오후 3:16:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.10.26 : Yoo.Chi.Hoon] 10/26 감리 검토요청으로 목록 컬럼명변경 및 검색조건 컬럼명 불일치 항목 visible 처리(태그구분, 서비스실행사업)
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", ""); // 단위업무
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", ""); // 단위업무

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
   
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            util.Control.setFocus(app, "ipb2");
            util.Control.redraw(app, "grpData");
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
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(6, 0)['startDate']);
    voDsMap.setValue("END_DATE"  , DateUtil.getFewMonthAgoDate(6, 0)['endDate']);

    util.Control.redraw(app, "grpSearch");

    var voMainAppIns = app.getRootAppInstance();
    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값

    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }
    
    /*자원조회*/
    util.Submit.send(app, "subOnload2", function(pbSuccess) {});
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {

        if (pbSuccess) {
            voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);

            // 조회 버튼 클릭
            app.lookup("dsjbpsSeCd").setFilter("ADDTNG_MNG_VALUE1 == 'Y'");
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
            //doList();
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){

    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", search)) return false;
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);
    
    util.Control.redraw(app, ["comPageIndex1"]);
    

    search();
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
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(6, 0)['startDate']);
    voDsMap.setValue("END_DATE"  , DateUtil.getFewMonthAgoDate(6, 0)['endDate']);
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    voDsMap.setValue("SEARCH_GUBN", "01");

    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4. 이전검색 그리드 데이터셋 클리어
    //util.DataSet.clear(app, "dsCaseInqList");
    //app.lookup("comGridTitle").setAppProperty("rowCount", 0);

    util.Control.setFocus(app, "ipb2");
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
    var vnRowData = grdList.getSelectedRow().getRowData();
    
    var initValue = {
        "data" : vnRowData
    }
    
    util.Dialog.open(app, "app/aimns/casemng/eduComplSchdlMngPop", "교육이수일정관리", 940, 175, function(/*cpr.events.CUIEvent*/ e){
    	
    	/**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
    	if (!ValueUtil.isNull(returnValue)) {
            if (returnValue) {
                doList("save");
            }
        }
    }, initValue);
    
    console.log("vnRowData : " + JSON.stringify(initValue));
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
            dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명

            util.Control.redraw(app, "grpSearch");
        }
    });    
}




/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e){

    var sipb1 = e.control;

    var detailUrl   = "app/itgcm/bizcmmns/popup/srvcExcnBizListPop";
    var detailTitle = "서비스실행사업목록";

    var vsInstTypeSeCd = ""; // 기관유형구분
    var vsSrvcYr = app.lookup("cmnDaterangePicker1").startDate;
    if (vsSrvcYr != null){
        vsSrvcYr = vsSrvcYr.substr(0, 4);
    } 
    var voInitValue = {
        "BIZ_YR": vsSrvcYr
    };

    util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {

            app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); //  서비스실행사업번호
            app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //  서비스실행사업명
            
            util.Control.redraw(app, "grpSearch");
        }
    }, voInitValue);      
}

/*
 * 서치 인풋에서 value-change 이벤트 발생 시 호출.
 * SearchInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onSipb1ValueChange(e){

    var sipb1 = e.control;

    app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NO", "");
    app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NM", "");
}


/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){

    var sipb2 = e.control;

    var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("INST_NO", ""); 
        dmSearch.setValue("INST_NM", "");

    util.Control.redraw(app, "grpSearch");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){

    var sipb2 = e.control;

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명            
        }

        util.Control.redraw(app, "grpSearch");
    });
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

