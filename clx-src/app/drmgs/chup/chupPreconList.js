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
var vdTodayDate   = moment().format(vsFormat);                          // 오늘일자
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
var vsYear        = vdTodayDate.substring(0,4);                         // 올해연도(YYYY)
var userId        = util.Auth.getUserInfo(app, "USER_ID");              // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");              // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");      // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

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
            insptnTrgt();  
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
    console.log(vdTodayDate);
    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");

    voDsMap.setValue( "START_DATE" , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue( "END_DATE" ,  DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    util.Control.redraw(app, "grpSearch");
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        voDsMap.setValue( "UNT_TASKWK_SE_CD", untTaskwkSeCd);
        // 성별구분코드(SXDC_SE_CD)에서 미확인이 사용안함으로 되어 있어서 추가. 추후 use_yn이 바뀌면 아래는 삭제 할 것! 
        var data = {
            "CMMNS_CD_VALUE" : "X",
            "CMMNS_CD_VALUE_NM" : "미확인",
            "UP_CMMNS_CD_VALUE" : "0"
        };
        app.lookup("dsSxdcSeCd").addRowData(data);
        // 성별구분코드 추가 끝
        doList();
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    search();
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb1 = e.control;
    
        /* 2022-03-21 YOO-CHI-HUN */    
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_005", "자원제공서비스 목록", 1024, 400, function(e){
        
        var dialog = e.control;
       
        var voReturnVal = dialog.returnValue;
        
        console.log(voReturnVal);
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            // util.Grid.setCellValue(app, "grdList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
            util.Control.setValue(app, "sipb1", voReturnVal["PVSN_RESRCE_NM"]);
            
        }
        
    });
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

            dmSearch.setValue("INST_NO", voReturnVal["INST_NO"]);   //담당기관번호
            dmSearch.setValue("INST_NM", voReturnVal["INST_NM"]);   //담당기관명
            util.Control.redraw(app, "grpSearch");
        }

    });
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){

    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app,  "dmSearch");
    
    // 2.검색조건 등록일자 값 셋팅 
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue( "START_DATE" , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue( "END_DATE" ,  DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");
    
    voDsMap.setValue( "UNT_TASKWK_SE_CD", untTaskwkSeCd);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick2(e){
    // 2023-02-21 권한에 따른 이벤트 처리
    if(dtlInqButton != "Y"){ // 상세보기 권한 없음
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;
    }
    var grdList = e.control;
    var initValue = grdList.getSelectedRow().getRowData();
    util.Dialog.open(app, "app/drmgs/chup/chupPreconListPopup", "수검이력", 500, 300
    , function(e){
        doList();
    }, initValue);
}

/*
 * 수검대상 여부 확인
 */
function insptnTrgt(){
    var dsList = app.lookup("dsList");
    for(var i = 0; i < dsList.getRowCount(); i++){
        var insptnTrgtYN = "";
        var birth = dsList.getValue(i, "TRPR_BRTH_YMD");
        birth = birth.substr(0,4) + "-" + birth.substr(4,2) + "-" + birth.substr(6,2);
        var birthDay = new Date(birth + "T00:00:00.000Z");
        
        var now = new Date();
        var yyyy = now.getFullYear();
        var mm = String(now.getMonth() + 1).padStart(2, "0");
        var dd = String(now.getDate()).padStart(2, "0");
        var nowYmd = yyyy + "-" + mm + "-" + dd + "T00:00:00.000Z"
        var today = new Date(nowYmd);
        
        var years = today.getFullYear() - birthDay.getFullYear(); // 만나이
        if(years < 19){
            if(dsList.getValue(i, "INSPTN_YN") == "N"){ // 수검여부
                insptnTrgtYN = "Y"
            } else {
                var insptnYmd = dsList.getValue(i, "INSPTN_YMD");
                insptnYmd = insptnYmd.substr(0,4) + "-" + insptnYmd.substr(4,2) + "-" + insptnYmd.substr(6,2);
                var insptnDate = new Date(insptnYmd + "T00:00:00.000Z");
                var insptnTerm = today.getFullYear() - insptnDate.getFullYear();
                if(insptnTerm < 3){ // 수검 받은지 3년 미만
                    insptnTrgtYN = "N";
                } else {
                    insptnTrgtYN = "Y";
                }
            }
        } else {
            insptnTrgtYN = "N"; // 19세 이상은 비대상
        }
        dsList.setValue(i, "INSPTN_TRGT_YN", insptnTrgtYN);
    }
    dsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED );
    util.Control.redraw(app, "grpData");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}
