//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//=================================================================================
/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subCounsDashboardList", function(pbSuccess){
        
//        console.log("dsDscsnPrfmncMain : ", app.lookup("dsDscsnPrfmncMain").getRowDataRanged());
//        console.log("dsDscsnPrfmncDetail : ", app.lookup("dsDscsnPrfmncDetail").getRowDataRanged());
//        console.log("dsSchdlcyberDscs : ", app.lookup("dsSchdlcyberDscs").getRowDataRanged());
//        console.log("dsSchdlcyberOut : ", app.lookup("dsSchdlcyberOut").getRowDataRanged());
//        console.log("dsMngrMntrgSchd : ", app.lookup("dsMngrMntrgSchd").getRowDataRanged());
        
        // 모니터링 당직자 명 셋팅
        if (app.lookup("dsMngrMntrgSchd").getRowCount() > 0) {
            var cnsltntNm = util.DataSet.getValue(app, "dsMngrMntrgSchd", 0, "CNSLTNT_NM");     // 상담원명             
            var mblTelNo = util.DataSet.getValue(app, "dsMngrMntrgSchd", 0, "MBL_TELNO_ENCPT");     // 상담원 연락처
            var vsFormatVal = util.Validator.phoneFormatter(mblTelNo, 1); //연락처 하이픈 처리
            app.lookup("opt31").value = cnsltntNm + " " + vsFormatVal;
        }
        
        // 오늘의일정 사이버상담 셋팅
        if (app.lookup("dsSchdlcyberDscs").getRowCount() > 0) {   
            var timeVal1 = "";
            var timeVal2 = "";
            var timeVal3 = "";
            var timeVal4 = "";
            var timeVal5 = "";
            var timeVal6 = "";
            var timeVal7 = "";
            app.lookup("dsSchdlcyberDscs").forEachOfUnfilteredRows(function(row) {
                
                var timeSeNum   = row.getValue("TIME_SE_NUM");    // 기간구분번호
                var cnsltntNm   = row.getValue("CNSLTNT_NM");     // 상담원명
                var vcatnYn     = row.getValue("VCATN_YN");       // 휴가여부
                
                if (vcatnYn == "Y"){
                    cnsltntNm = cnsltntNm + "(휴가)" + " "; 
                }else{
                    cnsltntNm = cnsltntNm + " ";
                }
                                
                if (timeSeNum == 1) {
                    timeVal1 += cnsltntNm;
                }else if(timeSeNum == 2){
                    timeVal2 += cnsltntNm;
                }else if(timeSeNum == 3){
                    timeVal3 += cnsltntNm;
                }else if(timeSeNum == 4){
                    timeVal4 += cnsltntNm;
                }else if(timeSeNum == 5){
                    timeVal5 += cnsltntNm;
                }else if(timeSeNum == 6){
                    timeVal6 += cnsltntNm;
                }else if(timeSeNum == 7){
                    timeVal7 += cnsltntNm;
                }
                
                app.lookup("opt32").value = timeVal1;
                app.lookup("opt33").value = timeVal2;
                app.lookup("opt34").value = timeVal3;
                app.lookup("opt37").value = timeVal4;
                app.lookup("opt35").value = timeVal5;
                app.lookup("opt38").value = timeVal6;
                app.lookup("opt36").value = timeVal7;
            });
        }
        
        // 오늘의일정 사이버아웃리치 셋팅
        if (app.lookup("dsSchdlcyberOut").getRowCount() > 0) {   
            var timeVal1 = "";
            var timeVal2 = "";
            var timeVal3 = "";
            app.lookup("dsSchdlcyberOut").forEachOfUnfilteredRows(function(row) {
                var timeSeNum   = row.getValue("TIME_SE_NUM");    // 기간구분번호
                var cnsltntNm   = row.getValue("CNSLTNT_NM");     // 상담원명
                var vcatnYn     = row.getValue("VCATN_YN");       // 휴가여부
                
                if (vcatnYn == "Y"){
                    cnsltntNm = cnsltntNm + "(휴가)" + " "; 
                }else{
                    cnsltntNm = cnsltntNm + " ";
                }
                                
                if (timeSeNum == 1) {
                    timeVal1 += cnsltntNm;
                }else if(timeSeNum == 2){
                    timeVal2 += cnsltntNm;
                }else if(timeSeNum == 3){
                    timeVal3 += cnsltntNm;
                }
                
                app.lookup("opt39").value = timeVal1;
                app.lookup("opt40").value = timeVal2;
                app.lookup("opt47").value = timeVal3;
            });
        }
        //console.log("dmLvffcPrcsBassInfo : ", app.lookup("dmLvffcPrcsBassInfo").getDatas());
        //console.log("dmNextAtendb : ", app.lookup("dmNextAtendb").getDatas());
        //console.log("dmAtendb : ", app.lookup("dmAtendb").getDatas());
        
        // 퇴근일자 셋팅
        if (app.lookup("dmLvffcPrcsBassInfo") != null) {
            var lvffcDt     = app.lookup("dmLvffcPrcsBassInfo").getValue("LVFFC_DT");    // 퇴근일시                        

            // 퇴근일시 셋팅
            if (lvffcDt != null && lvffcDt != "") {
                app.lookup("opt48").value = "      오늘 퇴근   " + lvffcDt;
                util.Control.setEnable(app, true, "btn4"); // 퇴근일자 있는경우 퇴근취소버튼 활성화
                app.lookup("btn4").style.setClasses(["btn-leave-work"]);
                app.lookup("btn3").style.setClasses(["btn-cancle-leave-work"]);
                
                app.lookup("btn4").enabled = true;
                app.lookup("btn3").enabled = false;
            }else{
                app.lookup("opt48").value = "      오늘 퇴근   ";
                app.lookup("btn4").style.setClasses(["btn-cancle-leave-work"]);
                app.lookup("btn3").style.setClasses(["btn-leave-work"]);
                
                app.lookup("btn4").enabled = false;
                app.lookup("btn3").enabled = true;
                
            }
        }
        
        // 다음출근일자 셋팅
        if (app.lookup("dmNextAtendb") != null) {
            var workYmd = app.lookup("dmNextAtendb").getValue("WORK_YMD");
            if (workYmd != null && workYmd != "") {
                app.lookup("opt14").value = "      다음 출근   " + workYmd;                
            }else{
                app.lookup("opt14").value = "      다음 출근   ";
            }
        }
        
        // 오늘 출근, 어제 출근 세팅
        if (app.lookup("dmAtendb") != null) {
            var thtdayAtendbDt  = app.lookup("dmAtendb").getValue("THTDAY_ATENDB_DT");  // 오늘출근일시
//            var whdaAtendbDt    = app.lookup("dmAtendb").getValue("WHDA_ATENDB_DT");    // 어제출근일시
            
            // 출근일시 셋팅_오늘
            if (thtdayAtendbDt != null && thtdayAtendbDt != "") {
                app.lookup("opt13").value = "      오늘 출근   " + thtdayAtendbDt;                
            }else{
                app.lookup("opt13").value = "      오늘 출근   ";
            }
            
            // 출근일시 셋팅_어제
//            if (whdaAtendbDt != null && whdaAtendbDt != "") {
//                app.lookup("opt49").value = "      어제 출근   " + whdaAtendbDt;                
//            }else{
//                app.lookup("opt49").value = "      어제 출근   ";
//            }                                                            
        }
        
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}


function doMsgClick(e){
    var obj = e.control;
    for(var i=1; i<=2 ; i++){
        app.lookup('grpTitle' + i).style.setClasses('card-title hidden');
        app.lookup('grpTitle' + i + 'Grid').visible = false;
    }
    obj.style.setClasses('card-title');
    app.lookup(obj.id + 'Grid').visible = true;
}


//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    util.DataMap.reset(app, "dmSearchParam");
    var vsToday         = moment().subtract(0, "months").format("YYYYMMDD");    // 오늘일자(YYYYMMDD)
    var vsCurrMonth     = moment().subtract(0, "months").format("YYYYMM");      // 현재월
    var vsCurrYear      = moment().subtract(0, "months").format("YYYY");        // 현재년
    var vsUserId        = util.Auth.getUserInfo(app, "USER_ID");                // 상담사아이디
    var vsGroupAuthrt   = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");     // 종사자역할구분코드 
    
    // 종사자 역할구분코드 3이면 상담원ID 기준 조회 되도록 셋팅
    if (vsGroupAuthrt == 340) { 
        app.lookup("dmSearchParam").setValue("CONSTT_ID", vsUserId);
    }
    
    app.lookup("dmSearchParam").setValue("P_TODAY", vsToday);
    app.lookup("dmSearchParam").setValue("CURR_MONTH", vsCurrMonth);    
    app.lookup("dmSearchParam").setValue("CURR_YEAR", vsCurrYear);
    app.lookup("dmSearchParam").setValue("NTABRD_ESNTAL_NO", "10142");  // 게시판 고유번호_공지사항 조회 관리자공지
    // app.lookup("dmSearchParam").setValue("NTABRD_ESNTAL_NO", "10078");  // 게시판 고유번호_공지사항 조회 홈페이지 공지
    
    doList();
}


/*
 * "퇴근하기" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    util.Msg.confirm(app, "퇴근 처리 하시겠습니까?", null, function() {    
        util.Submit.send(app, "subLvffcPrcsSave", function(pbSuccess){
            if(pbSuccess){
                console.log("퇴근완료");
                doList();
                // 깃플 로그아웃 서브미션 호출
                util.Submit.send(app, "subGitpleLogout", function(pbSuccess){
                    if(pbSuccess){
                        //var msg = app.lookup("dmLogout").getValue("LOGOUT_MSG");
                        var msg = "깃플챗이 로그아웃 되었습니다.";            
                        util.Msg.alert(app, msg);                                    
                    }
                });
            }
        });
    });
}
/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;    
    
    util.openMainMenu(app, "app/couns/mngr/workaltmntmng/mngrMntrgSchdlMng", "관리자 모니터링 일정", function(){
        
    });
    
    //app.lookup("grd3").clearSelection();
}

/*
 * 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "상담자 목록", 940, 760, function(){
        
    });
}

/*
 * 모니터링담당자에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt43Click(e){
    util.openMainMenu(app, "app/couns/mngr/workaltmntmng/mngrMntrgSchdlMng", "모니터링 당직자 일정", function(){
        
    });
    
}

/*
 * 실시간게시판/특별관리대상 탭 에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptMore2Click(e){
    var tabId = app.lookup("tab1").getSelectedTabItem().id;

    if (tabId == "1") {
        util.openMainMenu(app, "app/couns/constt/bbsonm/bbsonmList", "실시간 위기사례", function(){        
        });
    }else if (tabId == "2") {
        util.openMainMenu(app, "app/couns/constt/chttmng/inqSpclaList", "특별관리 대상자", function(){        
        });
    }
}

/*
 * 공지사항(청소년상담)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptMoreClick(e){
    
    util.openMainMenu(app, "app/exam/demo/dyncBrd/dyncNtcBrd/dyncNtcBrdList", "관리자 공지사항", function(pcEmb){
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "PROGRAM_RM_CN" : "BOARD_ID_10142"    // 관리자 공지
                    //"PROGRAM_RM_CN" : "BOARD_ID_10078"  // 홈페이지 공지
                });            
            })
        } else {
            pcEmb.setAppProperties({
                "PROGRAM_RM_CN" : "BOARD_ID_10142"    // 관리자 공지
                //"PROGRAM_RM_CN" : "BOARD_ID_10078"  // 홈페이지 공지
            });
        }
    });
    
}

/*
 * 근무현황 에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOutputClick(e){
    var vsGroupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");       // 종사자역할구분코드
    // 종사자 역할구분코드 3이면 상담원으로 판단 그 외는 관리자로 처리
    if (vsGroupAuthrt == 340) { 
        util.openMainMenu(app, "app/couns/taskwkschmng/schprecon/meMnthngSch", "본인 월간일정", function(){        
        });
    }else{
        util.openMainMenu(app, "app/couns/taskwkschmng/schprecon/mnthngSchdl", "월간 일정", function(){        
        });
    }
     
    
}

/*
 * 오늘의일정 플러스버튼 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOutputClick2(e){
    util.openMainMenu(app, "app/couns/taskwkschmng/schprecon/dailySchAll", "일간 일정", function(){        
    });
    
}

/*
 * 오늘의일정 문자버튼 에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt30Click(e){
    util.Dialog.open(app, "app/itgcms/syscmmn/sms/SmsSend", "문자 발송", 940, 760, function(e) {        
    });
}

/*
 * 오늘의일정 전화버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt44Click(e){
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 검색", 940, 760, function(e) {
        
    });
}

/*
 * "퇴근취소" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    
    util.Msg.confirm(app, "퇴근 취소처리 하시겠습니까?", null, function() {
        util.Submit.send(app, "subLvffcPrcsDelete", function(pbSuccess){
            if(pbSuccess){
                //console.log("퇴근취소완료");
                // 퇴근취소 완료 후 퇴근하기 버튼 활성화, 취소버튼 비활성화
                app.lookup("opt48").value = "      오늘 퇴근   ";
                app.lookup("btn4").style.setClasses(["btn-cancle-leave-work"]);
                app.lookup("btn3").style.setClasses(["btn-leave-work"]);
                
                app.lookup("btn4").enabled = false;
                app.lookup("btn3").enabled = true;
            }
        });
    });
}


/*
 * "깃플챗 오늘 근무이력" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){
    var btn1 = e.control;
    
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/gitpleChttWorkHistory", "근무이력", 900, 500, function() {
        
    });
}
