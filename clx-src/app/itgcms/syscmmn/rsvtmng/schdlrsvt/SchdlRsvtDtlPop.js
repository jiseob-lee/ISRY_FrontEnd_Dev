/************************************************
 * @파일명 : SchdlRsvtDtlPop.js
 * @프로그램명 :  
 * @작성자 : Kim.Seong.Ok
 * @작성일자: 2022. 8. 30.
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsSysMenuNo = ""; // 시스템메뉴번호
var vsFormat = "";
var vdTodayDate = ""; // 오늘일자
var vsToday = ""; // 오늘일자(YYYYMMDD)
var vsCurrentYear = ""; // 올해연도(YYYY)

var instNo = ""; // 기관번호
var userId = ""; // 사용자ID
var userNm = ""; // 사용자명
var untTaskwkSeCd = ""; // 단위업무
var untTaskwk = ""; // 단위업무
var enfsnNo = ""; // 사용자종사자번호

// 자원분류관리고유번호
var resrceClMngEsntalNo = "";

// 예약일렬번호(색인일련번호)
var rsvtSn = "";

// 대상자정보번호
var trprInfoNo = "";

var viewType = ""

var voDmDtlParam = "";

var startDate = "";
var startHour = "";
var startMinute = "";

var endDate = "";
var endHour = "";
var endMinute = "";

var sysDt = "";
var date = "";
var time = "";

var isSave = "";
//=================================================================================
// [Function]
//================================================================================= 	
/**
 * 초기화
 */
function reset() {
    
    // 자원선택 select box 초기화
    app.lookup("cmb3").selectItem(0);
    app.lookup("cmb2").selectItem(0);
    
    startDate = vsToday;
    endDate = vsToday;
    
    app.lookup("cmnTimeCombo2").startTime = "";
    app.lookup("cmnTimeCombo2").startMinute = "";
    
    app.lookup("cmnTimeCombo2").endTime = "";
    app.lookup("cmnTimeCombo2").endMinute = "";
    
    util.DataSet.setValue(app, "dsList", 0, "DPCN_CHECK_START_TIME", "");
    
    var opt9 = app.lookup("opt9");
    opt9.value = app.lookup("txaSmsTxt2").length;
    
}

/**
 * 초기 설정
 */
function init() {
    
    isSave = "";
    
    if (app.lookup("dsTrprPtcptnPsbltyYlist").getRowCount() == 0) {
        util.Msg.alert(app, "등록된 상담(면접)실 정보가 없습니다.\n시설및물품예약 메뉴에서 시설및물품을 등록(대상자참여가능여부를 참여가능으로 선택) 해주세요.");
    }
    
    var voInitValue = app.getHostProperty("initValue");
    
    // 화면 타입 : 등록, 상세, 수정, 삭제
    viewType = voInitValue["viewType"];
    
    // 자원분류관리고유번호
    resrceClMngEsntalNo = voInitValue["resrceClMngEsntalNo"];
    
    // 예약일렬번호(색인일련번호)
    rsvtSn = voInitValue["rsvtSn"];
    
    // 대상자정보 번호
    trprInfoNo = voInitValue["trprInfoNo"];
    
    voDmDtlParam.setValue("RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
    voDmDtlParam.setValue("RSVT_SN", rsvtSn);
    voDmDtlParam.setValue("TRPR_INFO_NO", trprInfoNo);
    
    // 화면 구성(등록, 상세, 수정)
    setDtlCrud();
    
    doSysDt();
    
    // 화면 처리
    if (viewType == "CREATE") { // 신규 등록
        
        util.DataMap.setValue(app, "dmDtlParam", "SAVE_TYPE", "I");
        // 일시 기본값 적용(현재년도)
        var insertRowData = {
            RSVT_APLY_YMD: vsToday,
            INST_NO: instNo,
            UNT_TASKWK_SE_CD: util.DataMap.getValue(app, "dmDtlParam", "UNT_TASKWK_SE_CD"),
            USER_ID: userId,
            ENFSN_NO: enfsnNo,
            RSVT_APLY_ENFSN_NO: enfsnNo,
            RSVT_BGNG_YMD: vsToday,
            RSVT_END_YMD: "",
            RSVT_CHRCTR_SNDNG_YMD: vsToday,
            RSVT_SE_CD: "02",
            RSVT_CHRCTR_SNDNG_YN: "N"
        }
        
        app.lookup("grp8").enabled = false;
        
        app.lookup("dsList").addRowData(insertRowData);
        
        /** @type cpr.data.DataMap */
        var voUserInfoMap = util.Auth.getUserInfo(app);
        var voUserInfo = voUserInfoMap.getDatas();
        var insertPicData = {
            PIC_NO                  : voUserInfo["ENFSN_NO"],
            PIC_NM                  : voUserInfo["USER_NM"],
            PIC_INST_NO             : voUserInfo["INST_NO"],
            PIC_INST_NM             : voUserInfo["INST_NM"],
            PIC_USER_ID             : voUserInfo["USER_ID"],
            PIC_UNT_TASKWK_SE_CD    : voUserInfo["UNT_TASKWK_SE_CD"],
            PIC_MBL_TELNO           : voUserInfo["MOBILE"],
            PCHPRS_YN               : 'Y'
        }
        
        app.lookup("dsPicList").addRowData(insertPicData);
        
    } else if (viewType == "READ") { // 상세 진입
        
        util.DataMap.setValue(app, "dmDtlParam", "SAVE_TYPE", "U");
        console.log("resrceClMngEsntalNo = " + resrceClMngEsntalNo);
        console.log("rsvtSn = " + rsvtSn);
        console.log("trprInfoNo = " + trprInfoNo);
        
        app.lookup("grpSearch").visible = false;
        app.lookup("grpList2").readOnly = true;
        app.lookup("grpTabRoot2").readOnly = true;
        
        doDtl();
        
    }
    
    // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
    util.Control.redraw(app, "grpBoardDtl");
    
}

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} type 게시글 상세 조회 타입
 */
function setDtlCrud() {
    
    //console.log("setDtlCrud() -> viewType = " + viewType);
    
    var titleSeStr = "";
    
    if (viewType == "CREATE") {
        
        // 등록
        titleSeStr = "등록";
        util.Control.setVisible(app, false, ["btnUpdate", "btnRestore", "btnCancel"]);
        util.Control.setVisible(app, true, ["btnSave", "btnClose"]);
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
    } else if (viewType == "READ") {
        
        // 상세
        titleSeStr = "상세";
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnCancel", "btnClose"]);
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
    } else if (viewType == "UPDATE") {
        
        // 수정
        titleSeStr = "수정";
        util.Control.setVisible(app, false, ["btnUpdate", "btnCancel"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btnClose"]);
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
    }
    
    app.lookup("comFormTitle2").title = "일정예약" + titleSeStr;
    //app.lookup("grpBoardDtl").fieldLabel = "자원분류관리" + titleSeStr;
    
    // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
    util.Control.redraw(app, "comFormTitle2");
    //util.Control.redraw(app, "grpBoardDtl");
    
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    util.DataSet.setValue(app, "dsList", 0, "RSVT_APLY_YMD", vsToday);
    
    util.DataSet.setValue(app, "dsList", 0, "RSVT_END_YMD", util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_YMD"));
    
    //저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            console.log("저장 ===== ");
            isSave = "save";
            app.close(isSave);
        }
    });
}

/**
 * 예약취소 서브미션 호출
 */
function doRsvtCancle() {
    console.log("doRsvtCancle == 예약취소 버튼 클릭");
    //저장 서브미션 호출
    util.Submit.send(app, "subRsvtCancle", function(pbSuccess) {
        if (pbSuccess) {
            
            if (viewType == "READ") {
                util.Msg.alert(app, "예약이 취소되었습니다.", null, function() {
                    app.close("save");
                });
            } else if (viewType == "UPDATE") {
                util.DataMap.setValue(app, "dmDtlParam", "SAVE_TYPE", "I");
                doSave();
            }
            
            //app.close(isSave);
            //            doDtl(isSave);
            //            util.Msg.alert(app, "예약이 취소되었습니다.", null, function(){
            //                 doDtl(isSave);
            //            });
            
            //            if(viewType == "READ"){
            //                
            //            }else if(viewType == "UPDATE"){
            //                console.log("doRsvtCancle UPDATE  == 예약취소 버튼 클릭");
            //                util.DataMap.setValue(app, "dmDtlParam", "SAVE_TYPE", "I");
            //                doSave();
            //            }
            
        }
    });
}

/**
 * 상세 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtl(psStatus) {
    
    //상세 조회 서브미션 호출
    util.Submit.send(app, "subDtl", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
        startHour = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_HR").toString().substring(0, 2);
        startMinute = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_HR").toString().substring(2, 4);
        
        app.lookup("cmnTimeCombo2").startTime = startHour;
        app.lookup("cmnTimeCombo2").startMinute = startMinute;
        
        endHour = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_HR").toString().substring(0, 2);
        endMinute = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_HR").toString().substring(2, 4);
        
        app.lookup("cmnTimeCombo2").endTime = endHour;
        app.lookup("cmnTimeCombo2").endMinute = endMinute;
        util.DataSet.setValue(app, "dsList", 0, "DPCN_CHECK_START_TIME", startDate + startHour + startMinute);
        
        if (util.DataSet.getValue(app, "dsList", 0, "RSVT_CHRCTR_SNDNG_YN").toString() == "N") {
            app.lookup("grp8").enabled = false;
            
        } else {
            app.lookup("grp8").enabled = true;
            
        }
        
        // 예약이 취소상태인건 처리
        if (util.DataSet.getValue(app, "dsList", 0, "RSVT_STTS_SE_CD").toString() == "02") {
            util.Msg.alert(app, "예약이 취소된 \n일정 입니다.");
            util.Control.setVisible(app, false, ["btnSave", "btnUpdate", "btnRestore", "btnCancel"]);
            util.Control.setVisible(app, true, ["btnClose"]);
        } else {
            
            // 예약일시가 지난 건은 수정 및 예약 취소를 하실 수 없습니다.
            var rsvtBgngYmd = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_YMD").toString();
            var rsvtBgngHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_HR").toString();
            var rsvtEndHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_HR").toString();
            
            //        rsvtBgngYmd = "20221201";
            //        rsvtBgngHr = "0900";
            //        rsvtEndHr = "1000";
            //        
            //        //date = "20221130";
            //        time = "0828";
            
            var rsvtStime = moment(rsvtBgngYmd).hour(rsvtBgngHr.substr(0, 2)).minute(rsvtBgngHr.substr(2, 2));
            var rsvtEtime = moment(rsvtBgngYmd).hour(rsvtBgngHr.substr(0, 2)).minute(rsvtBgngHr.substr(2, 2));
            var sysDateTime = moment(date).hour(time.substr(0, 2)).minute(time.substr(2, 2));
            var diffMin = rsvtStime.diff(sysDateTime, "minutes");
            
            console.log("예약시작시간 = " + rsvtStime.format("YYYYMMDDHHmm"));
            console.log("예약종료시간 = " + rsvtEtime.format("YYYYMMDDHHmm"));
            console.log("현재서버시간 = " + sysDateTime.format("YYYYMMDDHHmm"));
            console.log("차이 = " + diffMin);
            
            if (Number(rsvtBgngYmd) < Number(date)) {
                
                // 01. 예약일이지난건
                
                util.Msg.alert(app, "예약일이 지난 예약은 \n저장(수정) 및 예약취소를 하실 수 없습니다.");
                util.Control.setVisible(app, false, ["btnSave", "btnUpdate", "btnRestore", "btnCancel"]);
                util.Control.setVisible(app, true, ["btnClose"]);
                //return false;    
            } else if (Number(rsvtBgngYmd) == Number(date)) {
                
                // 02. 예약일이 현재일과 같을때
                
                if (Number(diffMin) <= 30) {
                    
                    // 예약시간 30분전까지만 수정, 취소 불가능
                    util.Msg.alert(app, "당일 예약인 경우 예약시간 30분전까지만 \n저장(수정) 및 예약취소를 하실 수 있습니다.");
                    util.Control.setVisible(app, false, ["btnSave", "btnUpdate", "btnRestore", "btnCancel"]);
                    util.Control.setVisible(app, true, ["btnClose"]);
                    
                } else if (Number(diffMin) > 30) {
                    // 예약시간 30분전까지만 수정, 취소 가능
                    // 등록자만 수정가능
                    if(app.lookup("dsList").getValue(0, "USER_ID") != util.Auth.getUserInfo(app,"USER_ID")){
                        util.Control.setVisible(app, false, ["btnSave", "btnRestore", "btnUpdate", "btnCancel",]);
                        util.Control.setVisible(app, true, [ "btnClose"]);
                    }else{
                        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
                        util.Control.setVisible(app, true, ["btnUpdate", "btnCancel", "btnClose"]);
                    }
                }
                
            } else if (Number(rsvtBgngYmd) > Number(date)) {
                
                // 03. 예약일이 현재일보다 클때
                // 등록자만 수정가능
                if(app.lookup("dsList").getValue(0, "USER_ID") != util.Auth.getUserInfo(app,"USER_ID")){
                    util.Control.setVisible(app, false, ["btnSave", "btnRestore", "btnUpdate", "btnCancel",]);
                    util.Control.setVisible(app, true, [ "btnClose"]);
                }else{
                    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
                    util.Control.setVisible(app, true, ["btnUpdate", "btnCancel", "btnClose"]);
                }
            }
            
        }
        
        // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
        util.Control.redraw(app, "grpBoardDtl");
        
        var opt9 = app.lookup("opt9");
        opt9.value = util.DataSet.getValue(app, "dsList", 0, "RSVT_CHRCTR_SNDNG_CN").length;
        
        // 02. 예약일이 오늘날짜이고 예약시간이 지난 건은 수정 불가
        //        if(rsvtBgngYmd == date && Number(rsvtEndHr) <= Number(time) ){
        //             
        //             util.Msg.alert(app, "예약일이 현재일과 같고 예약 종료시간이 현재 시간과 같거나 지난 예약은 \n저장(수정) 및 예약취소를 하실 수 없습니다.");
        //             util.Control.setVisible(app, false, ["btnSave", "btnUpdate", "btnRestore", "btnCancel"]);
        //             util.Control.setVisible(app, true, ["btnClose"]);
        //             //return false;  
        //        }else if(rsvtBgngYmd == date && Number(rsvtEndHr) > Number(time) ){  
        //             
        //            
        ////             if(Number(rsvtBgngHr) > Number(time)){
        ////                 //util.Msg.alert(app, "당일 예약일이 현재일과 같고 예약시작시간이 지난 예약은 \n저장(수정) 및 예약취소를 하실 수 없습니다.");
        ////                 util.Control.setVisible(app, false, ["btnSave", "btnUpdate", "btnRestore", "btnCancel"]);
        ////                 util.Control.setVisible(app, true, ["btnClose"]);
        ////                //return false;  
        ////             }
        //             
        //        }
        
    });
}

function setSmsSndngTrgtList() {
    
    var dsList = app.lookup("dsList"); // 예약 정보 데이터
    var dsTrprInfo = app.lookup("dsTrprInfo"); // 대상자 정보 데이터
    var dsPicList = app.lookup("dsPicList"); // 담당자 정보 데이터
    
    var dsSmsSndngTrprList = app.lookup("dsSmsSndngTrprList");
    dsSmsSndngTrprList.clear();
    
    for (var i = 0; i < dsTrprInfo.getRowCount(); i++) {
        dsSmsSndngTrprList.addRow();
        dsSmsSndngTrprList.setValue(i, "RCPTN_MBL_TELNO", dsTrprInfo.getValue(i, "MBL_TELNO").toString()); //  test 번호 : 01100000000   
        //dsSmsSndngTrprList.setValue(i, "RCPTN_MBL_TELNO", "01100000000"); //  test 번호 : 01100000000      
        dsSmsSndngTrprList.setValue(i, "RCPTN_NM", dsTrprInfo.getValue(i, "TRPR_NM"));
    }
    
    console.log(dsSmsSndngTrprList.getRowDataRanged());
    
    var dsSmsSndngPicList = app.lookup("dsSmsSndngPicList");
    dsSmsSndngPicList.clear();
    for (var j = 0; j < dsPicList.getRowCount(); j++) {
        dsSmsSndngPicList.addRow();
        dsSmsSndngPicList.setValue(j, "RCPTN_MBL_TELNO", dsPicList.getValue(j, "PIC_MBL_TELNO").toString()); //  test 번호 : 01100000000 
        //dsSmsSndngPicList.setValue(j, "RCPTN_MBL_TELNO", "01100000000"); //  test 번호 : 01100000000    
        dsSmsSndngPicList.setValue(j, "RCPTN_NM", dsPicList.getValue(j, "PIC_NM"));
    }
    
    console.log(dsSmsSndngPicList.getRowDataRanged());
}

/**
 * 필수 입력사항 체크
 */
function validate() {
    
    // ### 01. 대상자 목록 예약 대상자 있는 지 체크
    var dsTrprInfo = app.lookup("dsTrprInfo"); // 대상자목록데이터
    console.log("대상자목록 = " + dsTrprInfo.getRowCount());
    if (dsTrprInfo.getRowCount() == 0) {
        util.Msg.alert(app, "대상자 검색을 하여 예약 대상자를 \n선택해주세요.");
        return false;
    }
    
    // ### 02. 일정예약 폼 필수 항목 체크
    if (!util.validate(app, "grpBoardDtl")) return false;
    
    // ### 03. 예약시간
    // 시간 09시 이전 20시 이상 선택시 밸리데이션 체크 > 후 데이터셋에 데이터 set
    
    var sHour = app.lookup("cmnTimeCombo2").startTime;
    var sMinute = app.lookup("cmnTimeCombo2").startMinute;
    
    var eHour = app.lookup("cmnTimeCombo2").endTime;
    var eMinute = app.lookup("cmnTimeCombo2").endMinute;
    
    if (sHour == "" || sMinute == "" || eHour == "" || eMinute == "") {
        util.Msg.alert(app, "예약시간을 선택해주세요.");
        return false;
    }
    
    if (Number(sHour) < 9 || Number(sHour) > 20) {
        
        util.Msg.alert(app, "예약시간은 오전 09시 00분 부터 오후 20시 50분 까지만 선택 하실 수 있습니다.");
        return false;
        
    }
    
    if (Number(eHour) < 9 || Number(eHour) > 21) {
        
        util.Msg.alert(app, "예약시간은 오전 09시 00분 부터 오후 21시 00분 까지만 선택 하실 수 있습니다.");
        return false;
    }
    
    if (Number(eHour) == 21) {
        
        if (Number(eMinute) > 0) {
            
            util.Msg.alert(app, "예약 종료 시간을 21시 선택시 21시 00분 까지만 선택 하실 수 있습니다.");
            return false;
            
        }
        
    }
    
    util.DataSet.setValue(app, "dsList", 0, "RSVT_BGNG_HR", sHour + sMinute);
    util.DataSet.setValue(app, "dsList", 0, "RSVT_END_HR", eHour + eMinute);
    
    // 01. 예약일이 오늘날짜 이전은 예약 수정 불가 알림창
    var rsvtBgngYmd = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_YMD").toString();
    var rsvtBgngHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_HR").toString();
    var rsvtEndHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_HR").toString();
    
    //    rsvtBgngYmd = "20221111";
    //    rsvtBgngHr = "1130";
    //    rsvtEndHr = "1230";
    //    
    //    time = "1100";
    
    if (viewType == "CREATE") {
        if (rsvtBgngYmd == date && Number(rsvtEndHr) < Number(time)) {
            
            util.Msg.alert(app, "당일 예약시간이 지난 예약은 \n등록 하실 수 없습니다.");
            return false;
        }
    } else if (viewType == "UPDATE") {
        
        if (Number(rsvtBgngYmd) < Number(date)) {
            
            util.Msg.alert(app, "예약일이 지난 예약은 \n저장(수정) 하실 수 없습니다.");
            return false;
        }
        
        // 수정시 체크
        // 02. 예약일이 오늘날짜이고 예약시간이 지난 건은 수정 불가
        if (rsvtBgngYmd == date && Number(rsvtEndHr) < Number(time)) {
            
            util.Msg.alert(app, "당일 예약일시가 지난 예약은 \n저장(수정) 하실 수 없습니다.");
            return false;
        } else if (rsvtBgngYmd == date && Number(rsvtEndHr) >= Number(time)) {
            
            if (Number(rsvtBgngHr) < Number(time)) {
                util.Msg.alert(app, "당일 예약일시가 지난 예약은 \n저장(수정) 하실 수 없습니다.");
                return false;
            }
            
        }
        
    }
    
    // 03. 수정시 기존 예약건 예약취소상태로 변경
    
    // 04. 신규 예약건으로 재 등록 처리
    
    // 05. 문자발송 > 예약문자발송일시 현재시간과 예약발송 시간 비교 5분전 발송 불가 5분 이상 발송
    
    // ### 04. 예약문자발송여부 Y 인 경우 예약발송시간 입력 체크
    var dsList = app.lookup("dsList"); // 예약 정보 데이터
    
    var rsvtChrctrSndngYmd = dsList.getValue(0, "RSVT_CHRCTR_SNDNG_YMD").toString();
    var rsvtChrctrSndngHr = dsList.getValue(0, "RSVT_CHRCTR_SNDNG_HR").toString();
    
    //rsvtChrctrSndngYmd = "20221109";
    //rsvtChrctrSndngHr = "1746";
    
    console.log("예약문자발송여부 ===== " + dsList.getValue(0, "RSVT_CHRCTR_SNDNG_YN").toString());
    if (dsList.getValue(0, "RSVT_CHRCTR_SNDNG_YN").toString() == "Y") {
        
        if (rsvtChrctrSndngHr == "") {
            util.Msg.alert(app, "예약문자발송을 (예) 로 선택 하셨습니다. 예약발송시간을 입력해주세요.");
            return false;
        }
        
        // 예약 문자 발송 입력 시간 현재시간과 비교 현재시간과 차이가 5분 이상 입력
        var chkInterVal = Number(rsvtChrctrSndngYmd + rsvtChrctrSndngHr) - Number(date + time);
        console.log("chkInterVal === " + chkInterVal);
        if (chkInterVal < 5) {
            util.Msg.alert(app, "현재일 예약문자발송일/시 를 설정시 최소 현재일시 보다 5분 이상 이후 로 설정해주세요. ");
            return false;
        }
        
    }
    
    // ### 05. 담당자 추가 여부 체크
    var dsPicList = app.lookup("dsPicList"); // 담당자목록 데이터
    console.log("담당자 목록 = " + dsTrprInfo.getRowCount());
    if (dsPicList.getRowCount() == 0) {
        util.Msg.alert(app, "행추가 버튼을 클릭하여 담당자를 \n선택해주세요.");
        return false;
    }
    
    // 담당자 그리드 필수 입력 항목 체크
    if (!util.validate(app, "grdList")) return false;
    
    // 담당자 주담당자 여부 체크(담당자가 2명이상일 경우 주담당자 여부체크.)
    var yCount = 0;
    for (var i = 0; i < dsPicList.getRowCount(); i++) {
        if (dsPicList.getValue(i, "PCHPRS_YN").toString() == "Y") {
            yCount++;
        }
    }
    
    // 주담당자 예 체크
    if (yCount == 0) {
        util.Msg.alert(app, "추가하신 담당자에 주담당자여부 '예' 인  \n주담당자 1명은 필수 선택해주세요.");
        return false;
    } else if (yCount > 1) {
        util.Msg.alert(app, "추가하신 담당자에 주담당자여부 '예' 인담당자가 1명 이상 입니다.  \n주담당자는 1명만 선택해주세요.");
        return false;
    }
    
    return true;
}

/**
 * 예약시간 중복 체크
 */
function doRsvtHrDpcnCheck() {
    
    // 예약시간 중복 체크 서브미션 호출
    util.Submit.send(app, "subDpcn", function(pbSuccess) {
        if (pbSuccess) {
            
            // 예약시간 중복 여부
            var dmDpcnYn = "";
            
            dmDpcnYn = util.DataMap.getValue(app, "dmDpcnYn", "DPCN_YN");
            
            if (dmDpcnYn == "Y") {
                util.Msg.alert(app, "이미 예약되어있는 시간 입니다.");
                return false;
            } else if (dmDpcnYn == "N") {
                console.log("중복 아님 예약 가능");
                
                if (viewType == "CREATE") {
                    doSave();
                } else if (viewType == "UPDATE") {
                    
                    doRsvtCancle();
                }
                
            }
            
        }
    });
}

/**
 * 서버시간 가져 오기
 */
function doSysDt() {
    
    // 예약시간 중복 체크 서브미션 호출
    util.Submit.send(app, "subSysDt", function(pbSuccess) {
        if (pbSuccess) {
            sysDt = app.lookup("dmSysDt").getValue("SYS_DT");
            var arr = ValueUtil.split(sysDt, ' ');
            date = arr[0];
            time = arr[1];
            console.log("서버일시 = " + date + " //// " + time);
        }
    });
}

/**
 * 날짜, 시간 VALIDATE 체크
 */
function saveValidateCheck(){
    var dti2 = app.lookup("dti2");
    
    var cmnTimeCombo2 = app.lookup("cmnTimeCombo2");
    
    if(dti2.value < moment().format("YYYYMMDD")){
        util.Msg.alert(app, "예약일은 현재일과 같거나 커야합니다.", null, function(){
            dti2.focus();
        });
        return false;
    }
    
    if(dti2.value <= moment().format("YYYYMMDD") 
        && cmnTimeCombo2.startTime < moment().format("HH") ){
        util.Msg.alert(app, "예약시작시간(시)을 확인해주세요.", null, function(){
             cmnTimeCombo2.focus();
        });
        return false; 
    }
    
    if(dti2.value <= moment().format("YYYYMMDD") 
        && cmnTimeCombo2.startTime <= moment().format("HH")
        && cmnTimeCombo2.startMinute < moment().format("mm") ){
        util.Msg.alert(app, "예약시작시간(분)을 확인해주세요", null, function(){
             cmnTimeCombo2.focus();
        });
        return false; 
    }
    
    if(dti2.value <= moment().format("YYYYMMDD") 
        && cmnTimeCombo2.endTime <= moment().format("HH") 
        && cmnTimeCombo2.endTime < cmnTimeCombo2.startTime){
        util.Msg.alert(app, "예약종료시간(시)을 확인해주세요.", null, function(){
             cmnTimeCombo2.focus();
        });
        return false; 
    }
    
    if(dti2.value <= moment().format("YYYYMMDD") 
        && cmnTimeCombo2.endTime <= cmnTimeCombo2.startTime 
        && cmnTimeCombo2.endMinute <= cmnTimeCombo2.startMinute ){
        util.Msg.alert(app, "예약종료시간(분)을 확인해주세요.", null, function(){
             cmnTimeCombo2.focus();
        });
        return false; 
    }
    
    return true;
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    vsSysMenuNo = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
    vsFormat = app.getAppProperty("format");
    vdTodayDate = moment().format(vsFormat); // 오늘일자
    vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
    vsCurrentYear = moment().subtract(0, "months").format("YYYY"); // 올해연도(YYYY)
    
    instNo = util.Auth.getUserInfo(app, "INST_NO"); // 기관번호
    userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
    userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
    untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
    untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK"); // 현재 선택된 단위업무
    enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 사용자종사자번호
    
    console.log("instNo=" + instNo);
    console.log("userId=" + userId);
    console.log("userNm=" + userNm);
    console.log("untTaskwkSeCd=" + untTaskwkSeCd);
    console.log("untTaskwk=" + untTaskwk);
    console.log("enfsnNo=" + enfsnNo);
    
    voDmDtlParam = app.lookup("dmDtlParam");
    
    // 요청 파라메터 초기화
    voDmDtlParam.clear();
    
    // 상세 요청 param
    voDmDtlParam.setValue("INST_NO", instNo);
    voDmDtlParam.setValue("USER_ID", userId);
    voDmDtlParam.setValue("ENFSN_NO", enfsnNo);
    voDmDtlParam.setValue("RSVT_APLY_ENFSN_NO", enfsnNo);
    
    if (untTaskwk != "U15") {
        voDmDtlParam.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    } else {
        voDmDtlParam.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    }
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            reset();
            init();
        }
    });
    
}

/*
 * [대상자 선택 팝업]서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb2Search(e) {
    var sipb2 = e.control;
    
    //현재 연결되어있는 이벤트
    var sipbRcptPic = e.control;
    var detailUrl = "app/itgcm/bizcmmns/popup/trprInfoInqPop";
    var detailTitle = "대상자정보 조회";
    
    //var vsTrprInfoNo = app.lookup("dmDetail").getValue("TRPR_INFO_NO"); // 대상자정보번호
    //var vsTrprNm     = app.lookup("dmDetail").getValue("TRPR_NM");      // 대상자명
    var vsTrprInfoNo = ""; // 대상자정보번호
    var vsTrprNm = ""; // 대상자명
    var vsChkCd = 5; // 체크코드
    var vsMblTelno = ""; // 휴대전화번호
    var vsTrptTelno = ""; // 전화번호
    var vsEmlAddr = ""; // 이메일
    var vsBrthYmd = "";
    var vsSxdcSeCd = "";
    //var vsUntTaskwk  = untTaskwk;
    var vsUntTaskwk = "";
    
    //console.log("dscsnUneartInsert.onSipbTrprInfoNoSearch.vsTrprInfoNo=[" + vsTrprInfoNo + "]");
    
    var voInitValue = {
        "TRPR_INFO_NO": vsTrprInfoNo,
        "TRPR_NM": vsTrprNm,
        "CHK_CD": vsChkCd,
        "MBL_TELNO": vsMblTelno,
        "TRPR_TELNO": vsTrptTelno,
        "TRPR_BRTH_YMD": vsBrthYmd,
        "SXDC_SE_CD": vsSxdcSeCd,
        "EML_ADDR": vsEmlAddr,
        "UNT_TASKWK": vsUntTaskwk
    };
    
    util.Dialog.open(app, detailUrl, detailTitle, 1280, 600, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        console.log("##### 대상자 선택 리턴 데이터");
        console.log(voReturnVal);
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            app.lookup("dsTrprInfo").build(voReturnVal);
            
            //              util.Grid.setCellValue(app, "grdTrprInfo", "TRPR_INFO_NO"        , voReturnVal["TRPR_INFO_NO"]    , selectGridIdx, false);  // 대상자정보번호
            //              util.Grid.setCellValue(app, "grdTrprInfo", "TRPR_NM"             , voReturnVal["TRPR_NM"]         , selectGridIdx, false);  // 대상자명
            //              util.Grid.setCellValue(app, "grdTrprInfo", "SXDC_SE_CD"          , voReturnVal["SXDC_SE_CD"]      , selectGridIdx, false);  // 성별
            //              util.Grid.setCellValue(app, "grdTrprInfo", "BRTH_YMD"            , voReturnVal["TRPR_BRTH_YMD"]   , selectGridIdx, false);  // 생년월일
            //              util.Grid.setCellValue(app, "grdTrprInfo", "ACBG_SE_CD"          , voReturnVal["ACBG_SE_CD"]      , selectGridIdx, false);  // 학력구분
            //              util.Grid.setCellValue(app, "grdTrprInfo", "GRDTN_STTS_SE_CD"    , voReturnVal["GRDTN_STTS_SE_CD"], selectGridIdx, false);  // 졸업상태구분
        }
        
        console.log("##### 대상자 선택 데이터");
        console.log(app.lookup("dsTrprInfo").getRowDataRanged());
        
        //        app.lookup("dsTrprInfo").setValue(0, "CASE_MNG_NO", "111111");
        //        app.lookup("dsTrprInfo").setValue(0, "CASE_MNG_ODRNO", "3");
        
        util.Control.redraw(app, "grpData");
        
    }, voInitValue);
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search(e) {
    var comSearchInput2 = e.control;
    
    //종사자(담당자)검색
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {
        
        var dialog = e.control;
        var instrIdx = app.lookup("grdList").getSelectedRowIndex();
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsPicList = app.lookup("dsPicList");
            
            for (var i = 0; i < dsPicList.getRowCount(); i++) {
                var picNo = dsPicList.getValue(i, "PIC_NO");
                
                if (picNo == voReturnVal["MEMBER_NO"]) {
                    util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                    return;
                }
            }
            //리턴값 설정
            app.lookup("dsPicList").setValue(instrIdx, "PIC_NO", voReturnVal.getValue("MEMBER_NO")); // 담당자번호
            app.lookup("dsPicList").setValue(instrIdx, "PIC_NM", voReturnVal.getValue("FLNM")); // 담당자명
            app.lookup("dsPicList").setValue(instrIdx, "PIC_INST_NO", voReturnVal.getValue("INST_NO")); // 담당기관번호
            app.lookup("dsPicList").setValue(instrIdx, "PIC_INST_NM", voReturnVal.getValue("INST_NM")); // 담당기관명
            app.lookup("dsPicList").setValue(instrIdx, "PIC_USER_ID", voReturnVal.getValue("USER_ID")); // 담당자 사용자아이디
            app.lookup("dsPicList").setValue(instrIdx, "PIC_UNT_TASKWK_SE_CD", voReturnVal.getValue("UNT_TASKWK_SE_CD")); // 담당자 단위업무구분
            app.lookup("dsPicList").setValue(instrIdx, "PIC_MBL_TELNO", voReturnVal.getValue("MBL_TELNO")); // 담당자 휴대번호
            util.Control.redraw(app, "grdList");
            
            console.log(app.lookup("dsPicList").getRowDataRanged());
        }
    });
    
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDti2BeforeValueChange(e) {
    var dti2 = e.control;
    
    if (e.newValue) {
        startDate = moment(e.newValue).format("YYYYMMDD");
        
//        if (Number(startDate) < Number(vsToday)) {
//            util.Msg.alert(app, "예약일은 현재일과 같거나 커야합니다.", null, function() {
//                e.preventDefault();
//                if (e.oldValue) startDate = e.oldValue;
//                e.control.focus();
//            });
//            return false;
//        }
        
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e) {
    var dti2 = e.control;
    startDate = moment(dti2.text).format("YYYYMMDD");
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDti4BeforeValueChange(e) {
    var dti4 = e.control;
    
    var chkDate = null;
    
    if (e.newValue) {
        chkDate = moment(e.newValue).format("YYYYMMDD");
        
        if (Number(chkDate) < Number(vsToday)) {
            util.Msg.alert(app, "예약문자발송일은 현재일과 같거나 커야합니다.", null, function() {
                e.preventDefault();
                if (e.oldValue) chkDate = e.oldValue;
                e.control.focus();
            });
            return false;
        }
        
    }
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    console.log("문자발송예약일 === " + app.lookup("dsList").getValue(0, "RSVT_CHRCTR_SNDNG_YMD"));
    
    doSysDt();
    
    // 주담당자 1명 필수 ????
    if (!validate()) return;
    
    // ### 예약문자발송(Y:예약일시 발송, N:즉시발송) 대상자 휴대번호 정보, 담당자 휴대번호 정보 map 셋팅
    //setSmsSndngTrgtList();
    
    // ###### 데이터 체크 #####
    console.log("일정예약 데이터 =====================");
    console.log(app.lookup("dsList").getRowDataRanged());
    console.log("대상자정보 데이터 =====================");
    console.log(app.lookup("dsTrprInfo").getRowDataRanged());
    console.log("담당자 데이터 =====================");
    console.log(app.lookup("dsPicList").getRowDataRanged());
    console.log("예약문자발송여부 (예)인 경우 발송대상 정보 데이터 =====================");
    //console.log(app.lookup("dsSmsSndngTrprList").getRowDataRanged());
    
    // ###### 데이터 체크 #####
    
    var valCheck = saveValidateCheck();
    
    if(valCheck){
        // 예약 중복 체크
        if (viewType == "CREATE") {
            util.Msg.confirm(app, "CRM-M001", null, function() {
                doRsvtHrDpcnCheck();
            });
        } else if (viewType == "UPDATE") {
            
            // 예약일시가 지난 건은 수정 및 예약 취소를 하실 수 없습니다.
            var rsvtBgngYmd = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_YMD").toString();
            var rsvtBgngHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_HR").toString();
            var rsvtEndHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_HR").toString();
            
            //    rsvtBgngYmd = "20221201";
            //    rsvtBgngHr = "0900";
            //    rsvtEndHr = "1000";
            //    
            //    //date = "20221130";
            //    time = "0828";
            
            var rsvtStime = moment(rsvtBgngYmd).hour(rsvtBgngHr.substr(0, 2)).minute(rsvtBgngHr.substr(2, 2));
            var rsvtEtime = moment(rsvtBgngYmd).hour(rsvtBgngHr.substr(0, 2)).minute(rsvtBgngHr.substr(2, 2));
            var sysDateTime = moment(date).hour(time.substr(0, 2)).minute(time.substr(2, 2));
            var diffMin = rsvtStime.diff(sysDateTime, "minutes");
            
            console.log("예약시작시간 = " + rsvtStime.format("YYYYMMDDHHmm"));
            console.log("예약종료시간 = " + rsvtEtime.format("YYYYMMDDHHmm"));
            console.log("현재서버시간 = " + sysDateTime.format("YYYYMMDDHHmm"));
            console.log("차이 = " + diffMin);
            
            if (Number(rsvtBgngYmd) == Number(date)) {
                
                // 02. 예약일이 현재일과 같을때
                
                if (Number(diffMin) <= 30) {
                    
                    // 예약시간 30분전까지만 수정, 취소 불가능
                    util.Msg.alert(app, "당일 예약인 경우 예약시간 30분전까지만 \n저장(수정) 및 예약취소를 하실 수 있습니다.");
                    return false;
                    
                }
                
            }
            
            util.Msg.alert(app, "수정시 기존 예약건은 예약취소가 되고 신규예약건으로 등록됩니다.\n 수정하시겠습니까.", null, function() {
                doRsvtHrDpcnCheck();
            });
        }
    }
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e) {
    var btnUpdate = e.control;
    viewType = "UPDATE";
    setDtlCrud();
}

/*
 * "예약취소" 버튼(btnCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancelClick(e) {
    var btnCancel = e.control;
    
    doSysDt();
    
    // 예약일시가 지난 건은 수정 및 예약 취소를 하실 수 없습니다.
    var rsvtBgngYmd = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_YMD").toString();
    var rsvtBgngHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_HR").toString();
    var rsvtEndHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_HR").toString();
    
    //    rsvtBgngYmd = "20221201";
    //    rsvtBgngHr = "0900";
    //    rsvtEndHr = "1000";
    //    
    //    //date = "20221130";
    //    time = "0831";
    
    var rsvtStime = moment(rsvtBgngYmd).hour(rsvtBgngHr.substr(0, 2)).minute(rsvtBgngHr.substr(2, 2));
    var rsvtEtime = moment(rsvtBgngYmd).hour(rsvtBgngHr.substr(0, 2)).minute(rsvtBgngHr.substr(2, 2));
    var sysDateTime = moment(date).hour(time.substr(0, 2)).minute(time.substr(2, 2));
    var diffMin = rsvtStime.diff(sysDateTime, "minutes");
    
    console.log("예약시작시간 = " + rsvtStime.format("YYYYMMDDHHmm"));
    console.log("예약종료시간 = " + rsvtEtime.format("YYYYMMDDHHmm"));
    console.log("현재서버시간 = " + sysDateTime.format("YYYYMMDDHHmm"));
    console.log("차이 = " + diffMin);
    
    if (Number(rsvtBgngYmd) == Number(date)) {
        
        // 02. 예약일이 현재일과 같을때
        
        if (Number(diffMin) <= 30) {
            
            // 예약시간 30분전까지만 수정, 취소 불가능
            util.Msg.alert(app, "당일 예약인 경우 예약시간 30분전까지만 \n저장(수정) 및 예약취소를 하실 수 있습니다.");
            return false;
            
        }
        
    }
    
    //    // 예약일시가 지난 건은 수정 및 예약 취소를 하실 수 없습니다.
    //    var rsvtBgngYmd = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_YMD").toString();
    //    var rsvtBgngHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_HR").toString();
    //    var rsvtEndHr = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_HR").toString();
    //    
    ////    rsvtBgngYmd = "20221110";
    ////    rsvtEndHr = "1200";
    //    
    //    
    //    // 01. 예약일이 오늘날짜 이전은 예약 취소 불가 알림창
    //    if(Number(rsvtBgngYmd) < Number(date)){     
    //         util.Msg.alert(app, "예약일이 지난 예약은 \n취소 하실 수 없습니다."); 
    //         return false;  
    //    } 
    //    
    //    
    //    // 02. 예약일이 오늘날짜이고 예약시간이 지난 건은 취소 불가
    ////    if(Number(rsvtBgngYmd+rsvtEndHr) <= Number(date+time) ){  
    ////         util.Msg.alert(app, "당일 예약일시가 지난 예약은 \n취소 하실 수 없습니다.");
    ////         return false;   
    ////    } 
    //    
    //    
    //    // 02. 예약일이 오늘날짜이고 예약시간이 지난 건은 수정 불가
    //    if(rsvtBgngYmd == date && Number(rsvtEndHr) <= Number(time) ){  
    //         
    //         util.Msg.alert(app, "당일 예약일이 현재일과 같고 예약 종료시간이 현재 시간과 같거나 지난 예약은 \n예약취소를 하실 수 없습니다.");
    //         return false;  
    //    }else if(rsvtBgngYmd == date && Number(rsvtEndHr) > Number(time) ){  
    //        
    //         if(Number(rsvtBgngHr) > Number(time)){
    //             util.Msg.alert(app, "당일 예약일이 현재일과 같고 예약시작시간이 지난 예약은 \n예약취소를 하실 수 없습니다.");
    //            return false;  
    //         }
    //         
    //    }
    
    console.log("예약취소 호출");
    // 03. 취시 기존 예약건 예약취소상태로 변경
    doRsvtCancle();
    
    // 04. 취소 문자 발송
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    viewType = "READ";
    setDtlCrud();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    var btnClose = e.control;
    app.close(isSave);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb2 = e.control;
    
    var vaNewSelection = e.newSelection;
    
    if (vaNewSelection.length == 0) return false;
    
    var selectedLabel = vaNewSelection[0].label;
    
    if (selectedLabel == "선택") {
        return false;
    }
    
    var selectedIndex = vaNewSelection[0].row.getIndex();
    
    util.DataSet.setValue(app, "dsList", 0, "RESRCE_NM", selectedLabel);
    util.DataSet.setValue(app, "dsList", 0, "RESRCE_CL_MNG_LCLAS_SE_CD", util.DataSet.getValue(app, "dsTrprPtcptnPsbltyYlist", selectedIndex, "RESRCE_CL_MNG_LCLAS_SE_CD"));
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb_PRTCR_AGRE_YNSelectionChange2(e) {
    var rdb_PRTCR_AGRE_YN = e.control;
    
    console.log("selected rdb = " + rdb_PRTCR_AGRE_YN.value);
    var grp8 = app.lookup("grp8");
    var dti1 = app.lookup("dti4");
    var dti2 = app.lookup("dti6");
    
    if (rdb_PRTCR_AGRE_YN.value == "N") {
        grp8.enabled = false;
        dti1.value = "";
        dti2.value = "";
    } else if (rdb_PRTCR_AGRE_YN.value == "Y") {
        grp8.enabled = true;
        dti1.value = vsToday;
        dti2.value = "";
    }
    
}

/*
 * 텍스트 에리어에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onTxaSmsTxt2Keyup(e) {
    var txaSmsTxt2 = e.control;
    var opt9 = app.lookup("opt9");
    opt9.value = txaSmsTxt2.length;
}