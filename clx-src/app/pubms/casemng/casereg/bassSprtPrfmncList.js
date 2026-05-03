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
var vdTodayDate   = moment().format(vsFormat);                          // 오늘일자
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var userId        = util.Auth.getUserInfo(app, "USER_ID");              // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");              // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");      // 권한목록
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", ""); // 단위업무
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", ""); // 단위업무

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
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");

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
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE"  , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);

    util.Control.redraw(app, "grpSearch");

    var voMainAppIns = app.getRootAppInstance();
    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값

    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }

    util.Control.setVisible( app, false, ["grp18"] );

    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {

        if (pbSuccess) {
            voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);

            // 조회 버튼 클릭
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
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE"  , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);

    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4. 이전검색 그리드 데이터셋 클리어
    util.DataSet.clear(app, "dsCaseInqList");
    app.lookup("comGridTitle").setAppProperty("rowCount", 0);

    // 조회 버튼 클릭
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");

    util.Control.setFocus(app, "ipb2");
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){


    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "기관검색", 1200, 600, function(e) {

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
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){

    /** 
     * @type cpr.controls.ComboBox
     */
    //청소년상태 필터링
    var vsCmbVal  = app.lookup("cmb3").value;
    var vcCmbSub  = app.lookup("cmb4");
    var vsDataSet = app.lookup("dsYngbgsSttsSclasSeCd");
    var cmbFilter = vsDataSet.setFilter("UP_CMMNS_CD_VALUE =="+"'"+vsCmbVal+"'");
    
    if(vsDataSet.getRowCount() == 0) {
        //청소년상태소분류가 0건인 경우 비활성화
        vcCmbSub.enabled = false;
    } else {
        //청소년상태소분류 활성화
        vcCmbSub.enabled = true;
    }
    vcCmbSub.selectItem(0);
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
 * 루트 컨테이너에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeydown(e){
    
    var group = e.control;

    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        search();
    }
}

/*
 * 서치 인풋에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onSipb1Keyup(e){

    var sipb1 = e.control;

    if(e.keyCode == cpr.events.KeyCode.TAB) {
        if(untTaskwk != "U07") {
            app.lookup("sipb1").setNextControl(app.lookup("ipb2"));
        } else {
            app.lookup("sipb1").setNextControl(app.lookup("cmb4"));
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    search();
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e){
    
    var btnDtlSave = e.control;

    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;

    util.Submit.send(app, "subSave", function(pbSuccess) {
        if(pbSuccess){
            util.Msg.alert(app, "저장되었습니다.", null, function(){}, "기본지원실적");
            doList("save");
        }else{
            util.Msg.alert(app, "저장이 되지 않았습니다.", null, function(){}, "기본지원실적");
        }
        // callBackData(app.lookup("dmSrvcPvsnRqst").getValue("SRVC_PVSN_RQST_NO"));
    });
    
}
