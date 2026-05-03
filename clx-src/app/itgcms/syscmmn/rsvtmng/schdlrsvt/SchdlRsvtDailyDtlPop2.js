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
var vnRowIdx = 0;
//=================================================================================
// [Function]
//================================================================================= 	

function doNowList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
                var resrceClMngEsntalNo = util.DataSet.getValue(app, "dsNowList", vnRowIdx, "RESRCE_CL_MNG_ESNTAL_NO");
                var rsvtSn = util.DataSet.getValue(app, "dsNowList", vnRowIdx, "RSVT_SN");
                    
                util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
                util.DataMap.setValue(app, "dmDtlParam", "RSVT_SN", rsvtSn);
        }
    });
    
}

function doDailyList(psStatus){
    
    var resrceClMngEsntalNo = util.DataSet.getValue(app, "dsNowList", vnRowIdx, "RESRCE_CL_MNG_ESNTAL_NO");
    var rsvtSn = util.DataSet.getValue(app, "dsNowList", vnRowIdx, "RSVT_SN");
        
    util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
    util.DataMap.setValue(app, "dmDtlParam", "RSVT_SN", rsvtSn);
    
    //대상자목록 조회 서브미션 호출
    util.Submit.send(app, "subDailyList", function(pbSuccess){});
    
    util.Control.redraw(app, "grpData2");
}


/**
 * 예약현황 Form 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtl(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtl", function(pbSuccess){
        
        if (util.DataSet.getValue(app, "dsForm", 0, "RSVT_BGNG_HR") != null || util.DataSet.getValue(app, "dsForm", 0, "RSVT_END_HR") != null){
            startHour = util.DataSet.getValue(app, "dsForm", 0, "RSVT_BGNG_HR").toString().substring(0,2);
            startMinute = util.DataSet.getValue(app, "dsForm", 0, "RSVT_BGNG_HR").toString().substring(2,4);
            
            
            app.lookup("cmnTimeCombo2").startTime = startHour;
            app.lookup("cmnTimeCombo2").startMinute = startMinute;
            
            
            endHour = util.DataSet.getValue(app, "dsForm", 0, "RSVT_END_HR").toString().substring(0,2);
            endMinute = util.DataSet.getValue(app, "dsForm", 0, "RSVT_END_HR").toString().substring(2,4);
                
            
            app.lookup("cmnTimeCombo2").endTime = endHour;
            app.lookup("cmnTimeCombo2").endMinute = endMinute;
            
            util.Control.redraw(app, "grpData2");
        }
        
    });
}

function doLoadList(psStatus){
	var grdList3 = app.lookup("grdList3");
    
    var resrceClMngEsntalNo = util.DataSet.getValue(app, "dsNowList", vnRowIdx, "RESRCE_CL_MNG_ESNTAL_NO");
    var rsvtSn = util.DataSet.getValue(app, "dsNowList", vnRowIdx, "RSVT_SN");
        
    util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
    util.DataMap.setValue(app, "dmDtlParam", "RSVT_SN", rsvtSn);
    
    doDailyList();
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
    app.lookup("dmDtlParam").setValue("POP_CODE", "POPUP");
    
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
        //조회되었습니다.
        util.Msg.notify(app, "INF-M001");
        
        doNowList();
        doDailyList();
    });
        vnRowIdx = 0;
        doDtl();
    
    app.lookup("grdList3").focusCell(vnRowIdx);
}

/*
 * 캘린더에서 date-click 이벤트 발생 시 호출.
 * Calendar의 날짜를 클릭 했을때 발생하는 이벤트.
 */
function onCal2DateClick2(e){
    //var cal2 = e.control;
    var cal = app.lookup("cal2");
    var searchDate = cal.value;
    util.DataMap.setValue(app, "dmDtlParam", "SEARCH_DATE", searchDate);
    
    vnRowIdx = 0;
    
    doNowList();
    doDailyList();
    doLoadList();
    doDtl();
    
    app.lookup("grdList3").focusCell(vnRowIdx);
}


/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick2(e){
    var btnDtlClose = e.control;
    app.close();
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdList3CellClick(e){
    vnRowIdx = util.Grid.getIndex(app, "grdList3");
    
    doDailyList();
    doLoadList();
    doDtl();
}
