/************************************************
 * @파일명 : SchdlRsvtDailyDtlPop.clx.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 26. 오후 8:23:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsSysMenuNo    = ""; // 시스템메뉴번호
var vsFormat       = "";
var vdTodayDate    = ""; // 오늘일자
var vsToday        = ""; // 오늘일자(YYYYMMDD)
var vsCurrentYear  = "";     // 올해연도(YYYY)

var instNo         = ""; // 기관번호
var userId         = ""; // 사용자ID
var userNm         = ""; // 사용자명
var untTaskwkSeCd  = "";   // 단위업무
var untTaskwk      = ""; // 단위업무
var enfsnNo        = ""; // 사용자종사자번호
var selectDtlRowIndex = 0;

var startDate = "";
var startHour = "";
var startMinute = "";

var endDate = "";
var endHour = "";
var endMinute = "";

//=================================================================================
// [Function]
//================================================================================= 	
function getData(){
    console.log("조회 날짜 = " + util.DataMap.getValue(app, "dmDtlParam", "SEARCH_DATE"));
    doDailyList();
}


/**
 * 예약현황 목록 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDailyList(psStatus){
    
    selectDtlRowIndex = 0;
    app.lookup("dsPicList").clear();
    app.lookup("dsForm").clear();
    app.lookup("dsList").clear();
    
    
    startDate = "";
    endDate = "";
    
    app.lookup("cmnTimeCombo2").startTime = "";
    app.lookup("cmnTimeCombo2").startMinute = "";
    
    app.lookup("cmnTimeCombo2").endTime = "";
    app.lookup("cmnTimeCombo2").endMinute = "";
    
    
    
    // 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDailyList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");   
            }
            
        }
        
        
        // 목록에 첫번째 리스트 데이터 요청
        if(util.DataSet.getRowCount(app, "dsList") > 0){
            util.Grid.selectRow(app, "grdList2", selectDtlRowIndex);
            //onGrdList2RowDblclick();
            
            var resrceClMngEsntalNo = util.DataSet.getValue(app, "dsList", selectDtlRowIndex, "RESRCE_CL_MNG_ESNTAL_NO");
            var rsvtSn = util.DataSet.getValue(app, "dsList", selectDtlRowIndex, "RSVT_SN");
            var trprInfoNo = util.DataSet.getValue(app, "dsList", selectDtlRowIndex, "TRPR_INFO_NO");
                
            util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
            util.DataMap.setValue(app, "dmDtlParam", "RSVT_SN", rsvtSn);
            
            console.log("resrceClMngEsntalNo == " + resrceClMngEsntalNo);
            console.log("rsvtSn == " + rsvtSn);
            console.log("trprInfoNo == " + trprInfoNo);
            
            doDtl();

        }
        //doDtl();
        util.Control.redraw(app, "grdList2");
        
    });
}


/**
 * 예약현황 Form 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtl(psStatus){
    
    // 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtl", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");  
            }
            
        }
        
        
        startHour = util.DataSet.getValue(app, "dsForm", 0, "RSVT_BGNG_HR").toString().substring(0,2);
        startMinute = util.DataSet.getValue(app, "dsForm", 0, "RSVT_BGNG_HR").toString().substring(2,4);
        
        
        app.lookup("cmnTimeCombo2").startTime = startHour;
        app.lookup("cmnTimeCombo2").startMinute = startMinute;
        
        
        endHour = util.DataSet.getValue(app, "dsForm", 0, "RSVT_END_HR").toString().substring(0,2);
        endMinute = util.DataSet.getValue(app, "dsForm", 0, "RSVT_END_HR").toString().substring(2,4);
            
        
        app.lookup("cmnTimeCombo2").endTime = endHour;
        app.lookup("cmnTimeCombo2").endMinute = endMinute;
        
        util.Control.redraw(app, "grpData");
        util.Control.redraw(app, "grdList");
        
    });
}





//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    vsSysMenuNo    = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
    vsFormat       = app.getAppProperty("format");
    vdTodayDate    = moment().format(vsFormat); // 오늘일자
    vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
    vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)
    
    instNo         = util.Auth.getUserInfo(app, "INST_NO"); // 기관번호
    userId         = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
    userNm         = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
    untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
    untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK"); // 현재 선택된 단위업무
    enfsnNo        = util.Auth.getUserInfo(app, "ENFSN_NO"); // 사용자종사자번호
    
    
    console.log("instNo=" + instNo);
    console.log("userId=" + userId);
    console.log("userNm=" + userNm);
    console.log("untTaskwkSeCd=" + untTaskwkSeCd);
    console.log("untTaskwk=" + untTaskwk);
    console.log("enfsnNo=" + enfsnNo);
    
    
    // 검색 조건 Map
    util.DataMap.setValue(app, "dmDtlParam", "INST_NO", instNo);
    
    
    if(untTaskwk != "U15"){
        util.DataMap.setValue(app, "dmDtlParam", "UNT_TASKWK_SE_CD", untTaskwk);
    }else{
        util.DataMap.setValue(app, "dmDtlParam", "UNT_TASKWK_SE_CD", untTaskwkSeCd);
    }
    
    
    util.DataMap.setValue(app, "dmDtlParam", "USER_ID", userId);
    
    util.DataMap.setValue(app, "dmDtlParam", "SEARCH_DATE", vsToday);
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 조회조건 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
            //util.Control.redraw(app, "grpSearch");
            
            // 현재일 데이터 요청
            ///onCal2DateClick2();
            getData();
        }
    });

}
//
///*
// * 캘린더에서 date-click 이벤트 발생 시 호출.
// * Calendar의 날짜를 클릭 했을때 발생하는 이벤트.
// */
//function onCal2DateClick(e){
//    var cal2 = e.control;
//    
//    var cal = app.lookup("cal2");
//    
//    searchDate = moment(e.date).format("YYYYMMDD");
//    
////    console.log(searchDate);
//    
//    util.DataMap.setValue(app, "dmSearchParam", "searchDate", searchDate);
//    
//    doList();
////    console.log(cal.getSelectedItems());
////    console.log(moment(e.date).format("YYYYMMDD"));
//    
//}
//
///*
// * 그리드에서 selection-change 이벤트 발생 시 호출.
// * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
// */
//function onGrdList2SelectionChange2(e){
//    var grdList2 = e.control;
//    
//    // 그리드에 선택한 row 심리검사예약관리번호 추출 전달
//    var voDsList = app.lookup("dsList");
//    var vnRowIdx = util.Grid.getIndex(app, "grdList2");
//    
//    
//    var searchKey = app.lookup("dsList").getValue(vnRowIdx, "TRL_INSP_RSVT_MNG_NO");
//    console.log(searchKey);
//    util.DataMap.setValue(app, "dmDetail", "TRL_INSP_RSVT_MNG_NO", searchKey);
//    
//    doTrlInspList();
//    
//}

/*
 * 캘린더에서 date-click 이벤트 발생 시 호출.
 * Calendar의 날짜를 클릭 했을때 발생하는 이벤트.
 */
function onCal2DateClick2(e){
    //var cal2 = e.control;
    var cal = app.lookup("cal2");
    
    var searchDate = cal.value;
    
    console.log("조회 날짜 = " + searchDate);
    
    util.DataMap.setValue(app, "dmDtlParam", "SEARCH_DATE", searchDate);
    
    getData();
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdList2RowDblclick(e){
    //var grdList2 = e.control;
    var grdList2 = app.lookup("grdList2");
    
    var vnRowIdx = util.Grid.getIndex(app, "grdList2");
    
    console.log("vnRowIdx == " + vnRowIdx);
    
    var resrceClMngEsntalNo = util.DataSet.getValue(app, "dsList", vnRowIdx, "RESRCE_CL_MNG_ESNTAL_NO");
    var rsvtSn = util.DataSet.getValue(app, "dsList", vnRowIdx, "RSVT_SN");
    var trprInfoNo = util.DataSet.getValue(app, "dsList", vnRowIdx, "TRPR_INFO_NO");
        
    util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
    util.DataMap.setValue(app, "dmDtlParam", "RSVT_SN", rsvtSn);
    
    console.log("resrceClMngEsntalNo == " + resrceClMngEsntalNo);
    console.log("rsvtSn == " + rsvtSn);
    console.log("trprInfoNo == " + trprInfoNo);
    
    doDtl();
            
    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick2(e){
    var btnDtlClose = e.control;
    app.close();
}
