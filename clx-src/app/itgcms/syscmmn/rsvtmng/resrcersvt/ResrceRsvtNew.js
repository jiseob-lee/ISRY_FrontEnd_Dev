/************************************************
 * @파일명 : ResrceRsvt.js
 * @프로그램명 :  
 * @작성자 : Kim.Seong.Ok
 * @작성일자: 2022. 8. 26.
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var userId = ""; //로그인 사용자 아이디

var instNo = ""; //로그인 사용자 기관번호

var enfsnNo = ""; //로그인 사용자 종사자번호

// 단위업무구분코드
// EX) 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04) 외
var untTaskwkSeCd = "";

// 시스템 현재 날짜
var sysDate = "";

// 달력에서 선택한 날짜
var searchDate = "";

// 등록, 상세, 수정 타입
var viewType = "";

// 시간 선택 select box 초기값 분은 10분 단위
var startHour = "";
var startMinute = "";
var endHour = "";
var endMinute = "";

// 선택 Tab index
var selectedTabIndex = "";

// Tab 실별예약현황 그리드 선택 Row index
var selectedRow1 = 0;
var selectedRow2 = 0;

// 실별현황, 전체현황 그리드 시간단위 마크를 위한 dsSet 컬럼 이름 배열
var voColNameArray = [];

// 팝업 타이틀
var popTitle = "시설및물품 종류 관리";

// 자원분류관리고유번호
var resrceClMngEsntalNo = "";

// 예약일렬번호(색인일련번호)
var rsvtSn = "";

// 상세조회용 파라메터
var voDmDtlParam = "";

// 자원예약현황 자원명 row 선택 idx
var selectedResrceRowIdx = "";

// 자원예약현황 자원명 > 상세 예약 row 선택 idx
var selectedResrceRsvtDtlRowIdx = "";

// 자원분류관리 혹은 자원예약 등록, 수정인지 구분(자원분류관리등록,수정 : 01 / 자원예약등록 : 02 / 자원예약수정 : 03 / 자원예약삭제 : 04)
var popUpSaveType = "";
var popUpSaveYn = "";

var oldSelectedMonth = "";
var newSelectedMonth = "";

// [Function]
//================================================================================= 

/**
 * 초기화
 */
function reset() {
    
    selectedResrceRowIdx = 0;
    selectedResrceRsvtDtlRowIdx = 0;
    
    popUpSaveType = "";
    popUpSaveYn = "N";
    // 검색 구분 select box 초기화
    app.lookup("cmb3").selectItem(0);
    
}

/**
 * 초기 설정
 */
function init() {
    
    if (app.lookup("dsResrceClMngLclasSeCd").getRowCount() == 0) {
        util.Msg.alert(app, "등록된 시설및물품 정보가 없습니다.\n공통코드에 시설및물품을 등록 해주세요.");
    }
    
    userId = util.DataMap.getValue(app, "dmInitInfo", "USER_ID");
    
    instNo = util.DataMap.getValue(app, "dmInitInfo", "INST_NO");
    console.log("instNo = " + instNo);
    enfsnNo = util.DataMap.getValue(app, "dmInitInfo", "ENFSN_NO");
    
    untTaskwkSeCd = util.DataMap.getValue(app, "dmInitInfo", "UNT_TASKWK_SE_CD");
    
    sysDate = util.DataMap.getValue(app, "dmInitInfo", "SYS_DATE");
    searchDate = sysDate;
    
    voDmDtlParam = app.lookup("dmDtlParam");
    
    // 요청 파라메터 초기화
    voDmDtlParam.clear();
    
    // 상세 요청 param
    
    newSelectedMonth = moment().date(1).format("YYYYMMDD");
    oldSelectedMonth = newSelectedMonth;
    
    voDmDtlParam.setValue("SEARCH_MONTHS", newSelectedMonth);
    voDmDtlParam.setValue("SEARCH_DATE", searchDate);
    voDmDtlParam.setValue("INST_NO", instNo);
    voDmDtlParam.setValue("USER_ID", userId);
    voDmDtlParam.setValue("ENFSN_NO", enfsnNo);
    voDmDtlParam.setValue("RSVT_APLY_ENFSN_NO", enfsnNo);
    voDmDtlParam.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    //voDmDtlParam.setValue("RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
    //voDmDtlParam.setValue("RSVT_SN", rsvtSn);
    
    
    // 최초 화면 로드시는 index 0
    //    selectedTabIndex = app.lookup("tab2").getSelectedTabItem().itemIndex;
    
    // 조회버튼 클릭
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    
    //callSubMissionTypeData();
    
    // 사용시간 초기값 셋팅 
    // 예약일자 기본값 적용(현재년도)
    //    var insertRowData = {
    //        INST_NO: instNo,
    //        USER_ID: userId,
    //        TASKWK_SYS_SE_CD: taskwkSeCd,
    //        RSVT_YMD: sysDate,
    //        REG_YMD: sysDate
    //    }
    //    
    //    app.lookup("dsFrom").addRowData(insertRowData);
    //    
    //    viewType = "CREATE";
    //    setDtlCrud(viewType, taskwkSeCd);
    //    
    //    setDtlTaskwkSeView();
    //    
    //    selectedTabIndex = app.lookup("tab2").getSelectedTabItem().itemIndex;
    //    
    //    callSubMissionTypeData();
    
}

function getData() {
    
    doResrceClMngList();
    
    //    if(selectedTabIndex == 0){
    //        //console.log("일별예약현황");
    //        doDailyRsvtPreconList();
    //    }else if(selectedTabIndex == 1){
    //        //console.log("주별예약현황");
    //        doWeeklyRsvtPreconList();
    //    }else if(selectedTabIndex == 2){
    //        //console.log("자원별예약현황 > 자원목록");
    //        doResrceClMngList();
    //    }
    
}

/**
 * 일별예약현황 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDailyRsvtPreconList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDailyRsvtPrecon", function(pbSuccess) {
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
 * 주별예약현황 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doWeeklyRsvtPreconList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subWeeklyRsvtPrecon", function(pbSuccess) {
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
 * 자원예약현황 조회 > 자원 목록 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doResrceClMngList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subResrceClMngList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            // Tab index가 2(자원별 예약현황인 경우만)
            if (popUpSaveType == "01" && popUpSaveYn == "Y") {
                //자원분류관리 등록 저장 혹은 수정인 경우
                selectedResrceRowIdx = 0;
                selectedResrceRsvtDtlRowIdx = 0;
            } else if (popUpSaveType == "02" && popUpSaveYn == "Y") {
                //자원예약 등록 저장인 경우(수정인경우는 현재 선택되어있는 상태 유지)
                selectedResrceRowIdx = 0;
                selectedResrceRsvtDtlRowIdx = 0;
            } else if (popUpSaveType == "04" && popUpSaveYn == "Y") {
                //자원예약 삭제 저장인 경우
                selectedResrceRowIdx = 0;
                selectedResrceRsvtDtlRowIdx = 0;
            }
            
            popUpSaveType = "";
            popUpSaveYn = "N";
            
            //            if(util.Grid.getRowCount(app, "grpList3") > 0){
            //                        
            //                util.Grid.selectRow(app, "grpList3", selectedResrceRowIdx);
            
            var voDsList = app.lookup("dsResrceClMngList");
            
            util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_ESNTAL_NO", voDsList.getValue(selectedResrceRowIdx, "RESRCE_CL_MNG_ESNTAL_NO"));
            
            doSelectedResrceRsvtPreconList();
            //            }
            
        }
    });
}

/**
 * 자원예약현황 > 자원명 선택 자원예약현황 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doSelectedResrceRsvtPreconList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subSelectedResrceRsvtPreconList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            //            if(util.Grid.getRowCount(app, "grpList4") > 0){
            //                        
            //                util.Grid.selectRow(app, "grpList4", selectedResrceRsvtDtlRowIdx);
            //            }
            
            filterResrceRsvtAltmntPrecon();
            
        }
    });
}

/**
 * 달력에 현재월 예약현황 건수 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doSelectedMonthsRsvtCnt(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subSelectedMonthsRsvtCnt", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            console.log("월별예약건수");
            console.log(app.lookup("dsMonthsRsvtCnt").getRowDataRanged());
            app.lookup("cal1").redraw();
            
        }
    });
}

/**
 * 자원분류관리 목록 팝업 호출
 */
function openResrceClMngListPop() {
    
    var initValue = {
        userId: userId,
        instNo: instNo,
        enfsnNo: enfsnNo,
        untTaskwkSeCd: untTaskwkSeCd
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/rsvtmng/resrcersvt/ResrceClMngListPop", popTitle, 940, 560, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            // 자원분류관리 목록 > 자원분류관리 등록 저장한 경우  > 팝업 닫을시 자원분류관리 select box 재 조회 갱신
            
            if (returnValue == "save") {
                popUpSaveYn = "Y";
                getData();
            }
            
        }
        
    }, initValue);
}

/**
 * 자원예약 상세 팝업 호출
 */
function openResrceRsvtDtlPop() {
    var calVal = app.lookup("cal1").value == null ? moment().format("YYYYMMDD") : app.lookup("cal1").value;
    var idParam = viewType == "CREATE" ? userId : app.lookup("grpList5").getCellValue(selectedResrceRsvtDtlRowIdx, "USER_ID");
    var initValue = {
        userId: idParam,
        instNo: instNo,
        enfsnNo: enfsnNo,
        untTaskwkSeCd: untTaskwkSeCd,
        viewType: viewType,
        resrceClMngEsntalNo: resrceClMngEsntalNo,
        rsvtSn: rsvtSn,
        calVal: calVal
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/rsvtmng/resrcersvt/ResrceRsvtDtlPop", "예약신청", 940, 560, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            // 자원예약 저장한 경우  > 팝업 닫을시 부모창 재 조회 갱신
            
            if (returnValue == "save") {
                popUpSaveYn = "Y";
                getData();
                doSelectedMonthsRsvtCnt();
            }
            
        }
        
        //app.lookup("grpList4").
        
    }, initValue);
}

/**
 * 선택 자원별 예약 시간 필터링
 */
function filterResrceRsvtAltmntPrecon() {
    
    var resrceClMngList = app.lookup("dsResrceClMngList");
    var rsvtPreconList = app.lookup("dsRsvtPreconList");
    var rsvtAltmntPreconList = app.lookup("dsRsvtAltmntPreconList");
    
    var resrceClMngEsntalNo = "";
    var startDate = "";
    var startTime = "";
    var endDate = "";
    var endTime = "";
    
    var rsvtSn = "";
    //    var rsvtSnBf = "";
    //    var rsvtSnAf = "";
    
    voColNameArray = [];
    voColNameArray = rsvtAltmntPreconList.getColumnNames();
    
    for (var i = 0; i < rsvtPreconList.getRowCount(); i++) {
        
        for (var j = 0; j < rsvtAltmntPreconList.getRowCount(); j++) {
            
            if (rsvtPreconList.getValue(i, "RESRCE_CL_MNG_ESNTAL_NO").toString() == rsvtAltmntPreconList.getValue(j, "RESRCE_CL_MNG_ESNTAL_NO").toString()) {
                
                resrceClMngEsntalNo = rsvtPreconList.getValue(i, "RESRCE_CL_MNG_ESNTAL_NO");
                startDate = rsvtPreconList.getValue(i, "RSVT_BGNG_YMD");
                startTime = rsvtPreconList.getValue(i, "RSVT_BGNG_HR");
                endDate = rsvtPreconList.getValue(i, "RSVT_END_YMD");
                endTime = rsvtPreconList.getValue(i, "RSVT_END_HR");
                
//                console.log("startDate ::::::::::::" + Number(startDate));
//                console.log("endDate ::::::::::::" + Number(endDate));
                
                rsvtSn = rsvtPreconList.getValue(i, "RSVT_SN");
                //                rsvtSnBf = rsvtPreconList.getValue(i-1, "RSVT_SN");
                //                rsvtSnAf = rsvtPreconList.getValue(i+1, "RSVT_SN");
                //                console.log("rsvtSn ::::::::::::" + rsvtSn);
                //                console.log("rsvtSnBf ::::::::::::" + rsvtSnBf);
                //                console.log("rsvtSnAf ::::::::::::" + rsvtSnAf);
                
                if (Number(startDate) == Number(endDate)) {
                    // 시작일과 종료일이 같은 단일 예약인 경우 마커 표시
                    replaceRsvtAltmntPreconDataSet(resrceClMngEsntalNo, startDate, startTime, endDate, endTime, rsvtSn);
                    
                } else if (Number(startDate) <= Number(endDate)) {
                    // 시작일과 종료일이 같지 않고 종료일이 더큰 다일 예약인 경우 마커 표시
                    
                    if (Number(startDate) == Number(searchDate)) {
                        // 시작일과 선택일 이 같은 케이스
                        
                        // 화면상 최대 마커 표시가 20:50 이므로 강제로 화면상 풀타임 셋팅
                        endTime = "2050";
                        
                        //replaceRsvtAltmntPreconDataSet01(resrceClMngEsntalNo, startDate, startTime, endDate, endTime);
                        
                    } else if (Number(startDate) < Number(searchDate) && Number(endDate) > Number(searchDate)) {
                        // 선택일자가 시작일보다 크고 종료일보다 작은 경우
                        
                        // 화면상 최소 마커 표시가 07:00 이므로 강제로 화면상 풀타임 셋팅
                        startTime = "0700";
                        
                        // 화면상 최대 마커 표시가 20:50 이므로 강제로 화면상 풀타임 셋팅
                        endTime = "2050";
                        
                        //replaceRsvtAltmntPreconDataSet02(resrceClMngEsntalNo, startDate, startTime, endDate, endTime);
                        
                    } else if (Number(endDate) == Number(searchDate)) {
                        // 선택일이 종료일과 같은 경우
                        // 화면상 최소 마커 표시가 07:00 이므로 강제로 화면상 풀타임 셋팅
                        startTime = "0700";
                        //replaceRsvtAltmntPreconDataSet03(resrceClMngEsntalNo, startDate, startTime, endDate, endTime);
                        
                    }
                    replaceRsvtAltmntPreconDataSet(resrceClMngEsntalNo, startDate, startTime, endDate, endTime, rsvtSn);
                }
            }
        }
    }
}

/**
 * 시간별 예약현황 마크 활성 데이터 가공 > 시작일과 종요일이 같은 단일 예약 마커 표시
 * resrceClMngEsntalNo : 자원분류관리고유번호
 * rsvtSn : 예약일련번호
 */
function replaceRsvtAltmntPreconDataSet(resrceClMngEsntalNo, startDate, startTime, endDate, endTime, rsvtSn) {
    
    var rsvtAltmntPreconList = app.lookup("dsRsvtAltmntPreconList");
    for (var i = 0; i < voColNameArray.length; i++) {
        
        for (var j = 0; j < rsvtAltmntPreconList.getRowCount(); j++) {
            
            //            console.log("RESRCE_CL_MNG_ESNTAL_NO ::::::::::" + rsvtAltmntPreconList.getValue(j, "RESRCE_CL_MNG_ESNTAL_NO").toString());
            //            console.log("resrceClMngEsntalNo ::::::::::" + resrceClMngEsntalNo);
            //console.log("RSVT_SN ::::::::::" + rsvtAltmntPreconList.getValue(j, "RSVT_SN").toString());
            //console.log("rsvtSn ::::::::::" + rsvtSn);
            
            // 2022.11.04 이태호_RSVT_SN 조건 추가
            //            if(rsvtAltmntPreconList.getValue(j, "RESRCE_CL_MNG_ESNTAL_NO").toString() == resrceClMngEsntalNo){
            if (rsvtAltmntPreconList.getValue(j, "RESRCE_CL_MNG_ESNTAL_NO").toString() == resrceClMngEsntalNo &&
                rsvtAltmntPreconList.getValue(j, "RSVT_SN").toString() == rsvtSn) {
                
                if (voColNameArray[i].toString() != "RESRCE_CL_MNG_ESNTAL_NO" && voColNameArray[i].toString() != "RESRCE_NM") {
                    if (Number(voColNameArray[i].toString().substring(1, 5)) >= startTime && Number(voColNameArray[i].toString().substring(1, 5)) < endTime) {
                        
                        var chkStr = rsvtAltmntPreconList.getRow(j).getValue(voColNameArray[i]);
                        
                        rsvtAltmntPreconList.getRow(j).setValue(voColNameArray[i].toString(), "Y");
                        
                        if (chkStr.toString().substring(0, 1) == "S") {
                            
                        } else if (chkStr.toString().substring(0, 1) == "E") {
                            
                            var eEndTimeHourCheckValue = Number(chkStr.toString().substring(1, 3));
                            var eEndTimeMinCheckValue = Number(chkStr.toString().substring(3, 5));
                            
                            var eEndTimeCheckValue = Number(chkStr.toString().substring(1, 5));
                            
                            var originEndTimeColumnName = "C" + chkStr.toString().substring(1, 5);
                            var replaceEndTimeColumnName = "C" + eEndTimeCheckValue.toString();
                            
//                            console.log("startDate = " + startDate);
//                            console.log("endDate = " + endDate);
                            
                            if (startDate == endDate) {
                                
                                if (eEndTimeMinCheckValue == 0) {
                                    replaceEndTimeColumnName = eEndTimeCheckValue - 50;
                                } else {
                                    replaceEndTimeColumnName = eEndTimeCheckValue - 10;
                                } // end if
                            }
                            
//                            console.log("eEndTimeMinCheckValue : " + eEndTimeMinCheckValue);
//                            console.log("orign Endtime : " + originEndTimeColumnName);
//                            console.log("replace Endtime : " + replaceEndTimeColumnName);
                            
                            if (voColNameArray[i] == originEndTimeColumnName) {
                                
//                                console.log("if orign Endtime : " + originEndTimeColumnName);
                                rsvtAltmntPreconList.getRow(j).setValue(originEndTimeColumnName, originEndTimeColumnName);
                            } // end if
                            
                            if (voColNameArray[i] == replaceEndTimeColumnName) {
//                                console.log("if replace Endtime : " + replaceEndTimeColumnName);
                                rsvtAltmntPreconList.getRow(j).setValue(replaceEndTimeColumnName, "Y");
                            } // end if
                            
                        } // end if
                        
                    } // end if
                    
                } // end if
                
            } // end if
            
        } // end for
        
    } // end for
    
    app.lookup("dsRsvtAltmntPreconList").commit();
    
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
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            reset();
            init();
            doSelectedMonthsRsvtCnt();
            //getData();
        }
    });
    
}

/*
 * "자원분류관리" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * "자원분류관리 목록" Popup Open
 */
function onBtn7Click(e) {
    var btn7 = e.control;
    
    popUpSaveType = "01";
    popUpSaveYn = "N";
    
    openResrceClMngListPop();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    getData();
    doSelectedMonthsRsvtCnt();
}

/*
 * "자원예약" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e) {
    var btn8 = e.control;
    
    // 등록인 경우 resrceClMngEsntalNo, rsvtSn 빈값
    resrceClMngEsntalNo = "";
    viewType = "CREATE";
    
    popUpSaveType = "02";
    popUpSaveYn = "N";
    
    openResrceRsvtDtlPop();
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab2SelectionChange2(e) {
    var tab2 = e.control;
    selectedTabIndex = tab2.getSelectedTabItem().itemIndex;
    selectedResrceRowIdx = 0;
    selectedResrceRsvtDtlRowIdx = 0;
    getData();
}

/*
 * 캘린더에서 date-click 이벤트 발생 시 호출.
 * Calendar의 날짜를 클릭 했을때 발생하는 이벤트.
 */
function onCal1DateClick2(e) {
    var cal1 = e.control;
    
    var cal = app.lookup("cal1");
    
    searchDate = moment(e.date).format("YYYYMMDD");
    
    util.DataMap.setValue(app, "dmDtlParam", "SEARCH_DATE", searchDate);
    
    getData();
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange2(e) {
    var cmb3 = e.control;
    
    var vaNewSelection = e.newSelection;
    
    if (vaNewSelection.length == 0) return false;
    
    var selectedLabel = vaNewSelection[0].label;
    var selectedValue = vaNewSelection[0].value;
    console.log("자원대분류구분 selected : " + selectedLabel + " / " + selectedValue);
    
    util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_LCLAS_SE_CD", selectedValue);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrpList3RowDblclick(e) {
    var grpList3 = e.control;
    
    selectedResrceRowIdx = util.Grid.getIndex(app, "grpList3");
    console.log("자원명 그리드 체인지 이벤트 : " + selectedResrceRowIdx);
    
    selectedResrceRsvtDtlRowIdx = 0;
    
    var voDsList = app.lookup("dsResrceClMngList");
    
    util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_ESNTAL_NO", voDsList.getValue(selectedResrceRowIdx, "RESRCE_CL_MNG_ESNTAL_NO"));
    
    doSelectedResrceRsvtPreconList();
    
}

///*
// * 그리드에서 row-dblclick 이벤트 발생 시 호출.
// * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
// */
//function onGrpList4RowDblclick(e){
//    var grpList4 = e.control;
//    
//    selectedResrceRsvtDtlRowIdx = util.Grid.getIndex(app, "grpList4");
//    console.log("자원명 예약현황 그리드 체인지 이벤트 : " + selectedResrceRsvtDtlRowIdx);
//    
//    var voDsList = app.lookup("dsRsvtPreconList");
//    
//    // 등록인 경우 resrceClMngEsntalNo, rsvtSn 빈값
//    resrceClMngEsntalNo = voDsList.getValue(selectedResrceRsvtDtlRowIdx, "RESRCE_CL_MNG_ESNTAL_NO");
//    rsvtSn = voDsList.getValue(selectedResrceRsvtDtlRowIdx, "RSVT_SN");
//    viewType = "READ";
//    
//    popUpSaveType = "03";
//    popUpSaveYn = "N";
//    
//    openResrceRsvtDtlPop();
//    
//}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear2(e) {
    var btnSearch = e.control;
    
    reset();
    init();
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrpList3CellClick2(e) {
    var grpList3 = e.control;
    
    selectedResrceRowIdx = util.Grid.getIndex(app, "grpList3");
    console.log("자원명 그리드 체인지 이벤트 : " + selectedResrceRowIdx);
    
    selectedResrceRsvtDtlRowIdx = 0;
    
    var voDsList = app.lookup("dsResrceClMngList");
    
    util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_ESNTAL_NO", voDsList.getValue(selectedResrceRowIdx, "RESRCE_CL_MNG_ESNTAL_NO"));
    
    doSelectedResrceRsvtPreconList();
    
}

///*
// * 그리드에서 cell-click 이벤트 발생 시 호출.
// * Grid의 Cell 클릭시 발생하는 이벤트.
// */
//function onGrpList4CellClick(e){
//    var grpList4 = e.control;
//    
//    selectedResrceRsvtDtlRowIdx = util.Grid.getIndex(app, "grpList4");
//    console.log("자원명 예약현황 그리드 체인지 이벤트 : " + selectedResrceRsvtDtlRowIdx);
//    
//    var voDsList = app.lookup("dsRsvtPreconList");
//    
//    // 등록인 경우 resrceClMngEsntalNo, rsvtSn 빈값
//    resrceClMngEsntalNo = voDsList.getValue(selectedResrceRsvtDtlRowIdx, "RESRCE_CL_MNG_ESNTAL_NO");
//    rsvtSn = voDsList.getValue(selectedResrceRsvtDtlRowIdx, "RSVT_SN");
//    viewType = "READ";
//    
//    popUpSaveType = "03";
//    popUpSaveYn = "N";
//    
//    openResrceRsvtDtlPop();
//}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrpList5RowDblclick(e) {
    var grpList5 = e.control;
    
    selectedResrceRsvtDtlRowIdx = util.Grid.getIndex(app, "grpList5");
    console.log("자원명 예약현황 그리드 체인지 이벤트 : " + selectedResrceRsvtDtlRowIdx);
    
    var voDsList = app.lookup("dsRsvtPreconList");
    
    // 등록인 경우 resrceClMngEsntalNo, rsvtSn 빈값
    resrceClMngEsntalNo = grpList5.getSelectedRow().getValue("RESRCE_CL_MNG_ESNTAL_NO");
    rsvtSn = grpList5.getSelectedRow().getValue("RSVT_SN");
    viewType = "READ";
    
    popUpSaveType = "03";
    popUpSaveYn = "N";
    
//    console.log("상세버튼 클릭 000000000 : " + resrceClMngEsntalNo);
//    console.log("상세버튼 클릭 111111111 : " + rsvtSn);
//    console.log("상세버튼 클릭 222222222 : " + viewType);
//    console.log("상세버튼 클릭 333333333 : " + popUpSaveType);
//    console.log("상세버튼 클릭 444444444 : " + popUpSaveYn);
    
    openResrceRsvtDtlPop();
    
}

/*
 * 캘린더에서 before-navigate 이벤트 발생 시 호출.
 * navigate 전에 발생하는 이벤트.
 */
function onCal1BeforeNavigate(e) {
    var cal1 = e.control;
    //    console.log(e);
    //    console.log(e.date);
    //   
    //    console.log(cal1.calendarType);
    //    var test = moment(e.date).date(1).format("YYYYMMDD");
    //    console.log(test);
    
    newSelectedMonth = moment(e.date).date(1).format("YYYYMMDD");
    
    console.log("BeforeNavigate newSelectedMonth = " + newSelectedMonth + " == oldSelectedMonth = " + oldSelectedMonth);
    
}

/*
 * 캘린더에서 navigate 이벤트 발생 시 호출.
 * Calendar의 다음 또는 이전 달력으로 이동 했을때 발생하는 이벤트.
 */
function onCal1Navigate3(e) {
    var cal1 = e.control;
    
    if (newSelectedMonth == oldSelectedMonth) {
        console.log("같음 == newSelectedMonth = " + newSelectedMonth + " == oldSelectedMonth = " + oldSelectedMonth);
        return false;
    }
    
    console.log("서비스 호출 == newSelectedMonth = " + newSelectedMonth + " == oldSelectedMonth = " + oldSelectedMonth);
    oldSelectedMonth = newSelectedMonth;
    
    voDmDtlParam.setValue("SEARCH_MONTHS", newSelectedMonth);
    
    doSelectedMonthsRsvtCnt();
}