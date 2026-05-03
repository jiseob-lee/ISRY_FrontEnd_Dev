/************************************************
 * @파일명 : jindan001.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2021. 12. 6. 오전 10:15:31
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - [2022. 06. 28.] Cha.Yoon.Hee 디자인 수정 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/* 버튼권한 제어*/
var inqUseYn = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN"); //상세조회버튼사용여부
var mngUseYn = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var regUseYn = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");    //등록버튼사용여부
var mdfUseYn = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");  //수정버튼사용여부
var delUseYn = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");    //삭제버튼사용여부

/* 버튼*/
var boInqUser = true;   /* 목록*/
var boDtlUser = true;   /* 상세*/
var boMngUser = true;   /* 관리*/
var boReqUser = true;   /* 저장*/
var boMdfUser = true;   /* 수정*/
var boDelUser = true;   /* 삭제*/
var btnUseVal = {};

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
        // alert(pbSuccess);
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
                var cmnDaterangePickerDscsnYmd = app.lookup("cmnDaterangePickerDscsnYmd");
                cmnDaterangePickerDscsnYmd.focus();
            }
        }        
    });
}

/** 권한그룹코드 화면버튼 권한
 * @param {cpr.core.AppInstance} app 앱인스턴스 (필수)
 * @param {String} paInsertBtnId 등록버튼ID
 * @param {String} paUpdateBtnId 수정버튼ID
 * @param {String} paDeleteBtnId 삭제버튼ID
 * @param {String} paSaveBtnId   저장버튼ID
 */
function setUserBtnAuth(app, paInsertBtnId, paUpdateBtnId, paDeleteBtnId, paSaveBtnId){
    
    /* 권한코드 get*/
    
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종*/
    boInqUser = (inqUseYn == 'Y' ? true : false);
    boDtlUser = (dtlUseYn == 'Y' ? true : false);
    boMngUser = (mngUseYn == 'Y' ? true : false);
    boReqUser = (regUseYn == 'Y' ? true : false);
    boMdfUser = (mdfUseYn == 'Y' ? true : false);
    boDelUser = (delUseYn == 'Y' ? true : false);
    
    paInsertBtnId != null ? paInsertBtnId : null;
    paUpdateBtnId != null ? paUpdateBtnId : null;
    paDeleteBtnId != null ? paDeleteBtnId : null;
    paSaveBtnId != null ? paSaveBtnId : null;
    
    /* 등록*/
    if (! ValueUtil.isNull(paInsertBtnId)) {
        if (! boReqUser) util.Control.setVisible(app, false, paInsertBtnId);
    }
    /* 저장*/
    if (! ValueUtil.isNull(paSaveBtnId)) {
        if (! boReqUser) util.Control.setVisible(app, false, paSaveBtnId);
    }
    /* 수정*/
    if (! ValueUtil.isNull(paUpdateBtnId)) {
        if (! boMdfUser) util.Control.setVisible(app, false, paUpdateBtnId);
    }
    /* 삭제*/
    if (! ValueUtil.isNull(paDeleteBtnId)) {
        if (! boDelUser) util.Control.setVisible(app, false, paDeleteBtnId);
    }
    
 btnUseVal = {
            "INQ_BUTTON_USE_YN"     : inqUseYn,   /* 목록*/
            "DTL_INQ_BUTTON_USE_YN" : dtlUseYn,   /* 상세*/
            "MNG_BUTTON_USE_YN"     : mngUseYn,   /* 관리*/
            "REG_BUTTON_USE_YN"     : regUseYn,   /* 저장*/
            "MDFCN_BUTTON_USE_YN"   : mdfUseYn,   /* 수정*/
            "DEL_BUTTON_USE_YN"     : delUseYn    /* 삭제*/
            };     
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){

    /* 버튼권한 추가 app, 등록, 수정, 삭제, 저장, 기타*/
    setUserBtnAuth(app, "btnInsert", null, null, null, null);      
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.DataMap.setValue(app, "dmListParam", "BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmListParam", "END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    util.Control.redraw(app, "grpSearch");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        // alert(pbSuccess);
        if (pbSuccess) {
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
//   if (!util.validate(app, "grpSearch")) return false;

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
 * 루트 컨테이너에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onBodyKeydown(/* cpr.events.CKeyboardEvent */ e){

    var group = e.control;

    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    }
    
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
        data : rowData,
        btnUseYn : btnUseVal
    };
    
    util.Dialog.open(app, "app/cysns/tlphondscsn/tlphondscsn/tlphonDscsnManage", "1388전화상담 상세내용", 960, 740, function(){
        doList("save")
    }, initValue);
    
}

/*
 * "신규등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick(e){
    var btnInsert = e.control;

    var initValue = {
        type : "CREATE",
        btnUseYn : btnUseVal
    };
    
    util.Dialog.open(app, "app/cysns/tlphondscsn/tlphondscsn/tlphonDscsnManage", "1388전화상담 등록", 960, 740, function(){
        doList("save")
    }, initValue);
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb2Search(e){
    
    var sipb2 = e.control;

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "권한별기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmListParam");
                dmSearch.setValue("RCPT_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("RCPT_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명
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
