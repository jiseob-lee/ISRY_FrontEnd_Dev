/*
 * cmnChartCircleRing1
 * ==> CASE_PRGRS_STTS_SE_CD(사례진행상태구분코드) : 01, 02, 03, 05
 * cmnChartCircleRing2
 * ==> CASE_PRGRS_STTS_SE_CD(사례진행상태구분코드) : 04
 * ==> TRMN_SRNG_RESULT_SE_CD(종결심사결과구분코드) : 01, 02, 03, 04
 * cmnChartCircleRing3
 * ==> CASE_PRGRS_STTS_SE_CD(사례진행상태구분코드) : 06, 07
 * cmnChartCircleRing4
 * ==> CASE_PRGRS_STTS_SE_CD(사례진행상태구분코드) : 08, 09, 10, 11
 *
 */

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwkSeCd = ""; // 단위업무
var userId = util.Auth.getUserInfo(app, "USER_ID");
if (util.Auth.getUserInfo(app, "UNT_TASKWK") != null) {
    untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");
}

var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsYear = vsToday.substr(0, 4); // 올해(YYYY)

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList() {
    //조회 서브미션 호출
    var dmCase = app.lookup("dmCase"); 
    dmCase.clear();
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            var standardDate = app.lookup("dsList").getValue(0, "EXCN_SN");
            if (standardDate != null) {
                if (standardDate.length >= 14) {
                    standardDate = standardDate.substr(0, 4) + "-" + standardDate.substr(4, 2) + "-" + standardDate.substr(6, 2) +
                        " " + standardDate.substr(8, 2) + ":" + standardDate.substr(10, 2) + ":" + standardDate.substr(12, 2);
                }
            }
            
            // 기준사례시작일 날짜 계산
            var nDate = new Date();
            var month = nDate.getMonth(); 
            
            var lastDate = new Date(vsYear, month, 0).getDate();
            if(month == "12"){
                vsYear = vsYear -1;
            }
            
            if(month < 10){
               month = "0" + month;
            }
            var standardCase = vsYear+"-"+month+"-01" + " ~ " + vsYear+"-"+month+"-"+lastDate;
            
            vdTodayDate = moment().format(vsFormat);
            var nowDate = vdTodayDate.substr(0, 19).replace("T", " ");
            var dcaDate = "";
            if(!ValueUtil.isNull(dmCase.getValue("LAST_MDFCN_DT"))){
                dcaDate = dmCase.getValue("LAST_MDFCN_DT");
                dcaDate = dcaDate.substr(0, 4) + "-" + dcaDate.substr(4, 2) + "-" + dcaDate.substr(6, 2) +
                    " " + dcaDate.substr(8, 2) + ":" + dcaDate.substr(10, 2) + ":" + dcaDate.substr(12, 2); 
            }
            
            app.lookup("optSubTitle1").value = dcaDate;
            app.lookup("optSubTitle2").value = nowDate;    
            app.lookup("optChartSubTitle").value = standardDate;
            app.lookup("optChartSubTitle2").value = standardCase;
           
            
            var dsNotice = app.lookup("dsNotice");
            for (var i = 0; i < dsNotice.getRowCount(); i++) {
                var ymd = dsNotice.getValue(i, "PSTG_BGNG_YMD");
                ymd = ymd.substr(0, 4) + "." + ymd.substr(4, 2) + "." + ymd.substr(6, 2);
                dsNotice.setValue(i, "PSTG_BGNG_YMD", ymd);
            }
            
            var dsReference = app.lookup("dsReference");
            for (var i = 0; i < dsReference.getRowCount(); i++) {
                var ymd = dsReference.getValue(i, "PSTG_BGNG_YMD");
                ymd = ymd.substr(0, 4) + "." + ymd.substr(4, 2) + "." + ymd.substr(6, 2);
                dsReference.setValue(i, "PSTG_BGNG_YMD", ymd);
            }
            
            var dsDocRcptn = app.lookup("dsDocRcptn");
            for (var i = 0; i < dsDocRcptn.getRowCount(); i++) {
                if (i < 5) {
                    var ymd = dsDocRcptn.getValue(i, "SNDNG_DT");
                    ymd = ymd.substr(0, 10);
                    ymd = ymd.replaceAll("-", ".");
                    dsDocRcptn.setValue(i, "SNDNG_DT", ymd);
                } else {
                    dsDocRcptn.deleteRow(i);
                }
            }
            
            var dsRcptUntTaskwkSeCd = app.lookup("dsRcptUntTaskwkSeCd");
            var findRow = dsRcptUntTaskwkSeCd.findFirstRow("CMMNS_CD_VALUE == '" + untTaskwkSeCd + "'");
            if (findRow != null) {
                if (findRow.getValue("ADDTNG_MNG_VALUE1") == "N") { // 병무청 연계 안함
                    app.lookup("grpCont2").getLayout().setColumnVisible(4, false);
                } else {
                    app.lookup("grpCont2").getLayout().setColumnVisible(4, true);
                }
                if (findRow.getValue("ADDTNG_MNG_VALUE2") == "N") { // 경찰청 연계 안함
                    app.lookup("grpCont2").getLayout().setColumnVisible(3, false);
                } else {
                    app.lookup("grpCont2").getLayout().setColumnVisible(3, true);
                }
                if (findRow.getValue("ADDTNG_MNG_VALUE4") == "N") { // 교육부 연계 안함
                    app.lookup("grpCont2").getLayout().setColumnVisible(2, false);
                } else {
                    app.lookup("grpCont2").getLayout().setColumnVisible(2, true);
                }
            }
            
            // 지역별 실적현황
            orgnResultSet();
            
            dsNotice.commit();
            dsReference.commit();
            dsDocRcptn.commit();
            console.log("dmCase = ", app.lookup("dmCase").getDatas());
            util.Control.redraw(app, "grpContent1Wrap");
            util.Control.redraw(app, "grpContent2Wrap");
            util.Control.redraw(app, "grpCont2");
            
            //chartBarSet();
            /*
             * 2023-05-18 반재정 부장님 요청
             * 청소년사이버상담인 경우 직위가 없어도 알림 안띄움
             */
            if(untTaskwkSeCd != "U11"){
                if(ValueUtil.isNull(app.lookup("dmJbpsSeCd").getValue("JBPS_SE_CD"))){
                    var alertMsg = "개인정보의 직위명이 입력되지 않았습니다.\n";
                    alertMsg += "'마이페이지 > 내 정보 수정'에서 직위를 선택하세요.";
                    util.Msg.alert(app, alertMsg);
                }    
            }
        }
    });
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var dmSearch = app.lookup("dmSearch");
    var srtYmd = vsYear + "0101";
    dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    //dmSearch.setValue("PRNMNT_USE_BGNG_YMD", srtYmd);
    //dmSearch.setValue("PRNMNT_USE_END_YMD", vsToday);
    
    dmSearch.setValue("PRNMNT_USE_BGNG_YMD", DateUtil.getFewMonthAgoDate(6, 0)['startDate']);
    dmSearch.setValue("PRNMNT_USE_END_YMD"  , DateUtil.getFewMonthAgoDate(6, 0)['endDate']);
    dmSearch.setValue("START_DATE", DateUtil.getFewMonthAgoDate(6, 0)['startDate']);
    dmSearch.setValue("END_DATE"  , DateUtil.getFewMonthAgoDate(6, 0)['endDate']);
    
    doList();
    
    app.lookup("grdList").selectRows(0);
}

///*
// * 2022-12-27 차트제거
// * bar차트 데이터셋(dsData) 구성
// */
//function chartBarSet() {
//    var dsList = app.lookup("dsList");
//    var dsList2 = app.lookup("dsList2");
//    var dsRgnList = app.lookup("dsRgnList");
//    var dsData = app.lookup("dsData");
//   
//    dsData.clearData();
//    for (var i = 0; i < dsRgnList.getRowCount(); i++) {
//        dsData.addRow();
//        dsData.setValue(i, "RGN", dsRgnList.getValue(i, "ADDTNG_MNG_VALUE1"));
//        var columnName = "PRFMNC_" + dsRgnList.getValue(i, "ADDTNG_MNG_VALUE2") + "_REG_NOCS";
//        dsData.setValue(i, "REG", dsList.getValue(0, columnName));
//        
//        columnName = "PRFMNC_" + dsRgnList.getValue(i, "ADDTNG_MNG_VALUE2") + "_PRGRS_NOCS";
//        dsData.setValue(i, "PRGRS", dsList.getValue(0, columnName));
//        
//        columnName = "PRFMNC_" + dsRgnList.getValue(i, "ADDTNG_MNG_VALUE2") + "_TRMN_NOCS";
//        dsData.setValue(i, "TRMN", dsList.getValue(0, columnName));
//        
//        //grdColumnAdd(dsRgnList.getValue(i, "ADDTNG_MNG_VALUE1"), dsRgnList.getValue(i, "ADDTNG_MNG_VALUE2"));
//    }
//    
//    var dsDataColNms = dsData.getColumnNames();
//    var regSum = 0; // 신규 합계
//    var prgrsSum = 0; // 진행 합계
//    var trmnSum = 0; // 종료 합계
//    for (var j = 0; j < dsDataColNms.length; j++) {
//        var dsDataColNm = dsDataColNms[j]; // RGN, REG, PRGRS, TRMN
//        for (var i = 0; i < dsRgnList.getRowCount(); i++) {
//            var dsRgnListColNm = "col" + dsRgnList.getValue(i, "ADDTNG_MNG_VALUE2");
//            if (dsDataColNm != "RGN") {
//                dsList2.setValue(j - 1, dsRgnListColNm, dsData.getValue(i, dsDataColNm));
//                if (j == 1) { // REG
//                    regSum = regSum + Number(dsData.getValue(i, dsDataColNm));
//                } else if (j == 2) { // PRGRS
//                    prgrsSum = prgrsSum + Number(dsData.getValue(i, dsDataColNm));
//                } else if (j == 3) { // TRMN
//                    trmnSum = trmnSum + Number(dsData.getValue(i, dsDataColNm));
//                }
//            }
//        }
//    }
//    dsList2.setValue(0, "합계", regSum);
//    dsList2.setValue(1, "합계", prgrsSum);
//    dsList2.setValue(2, "합계", trmnSum);
//    
//    util.Control.redraw(app, "grpChartWrap");
//    app.lookup("chartVerticalBar").pushData();
//    
//}

function grdColumnAdd(header, rngId) {
    
    var grdList = app.lookup("grdList");
    var dataSet = grdList.dataSet;
    
    var grdCellInd = grdList.header.getCellIndices();
    var grdColCnt = grdCellInd.length;
    
    dataSet.addColumn(new cpr.data.header.DataHeader("col" + rngId));
    
    grdList.addColumn({
        columnLayout: [{
            width: "40px"
        }],
        header: [{
            constraint: {
                rowIndex: 0,
                colIndex: grdColCnt,
                colSpan: 1,
                rowSpan: 1
            },
            configurator: function(configurator) {
                
                configurator.control = (function() {
                    var outPut_1 = new cpr.controls.Output("");
                    outPut_1.userAttr("colIdx", String(grdColCnt));
                    outPut_1.text = header;
                    outPut_1.style.css({
                        "text-align": "center"
                    });
                    return outPut_1;
                })();
            }
        }],
        detail: [{
            constraint: {
                rowIndex: 0,
                colIndex: grdColCnt
            },
            configurator: function(cell) {
                cell.columnName = "col" + rngId;
                cell.control = (function() {
                    var outPut_1 = new cpr.controls.Output("");
                    outPut_1.style.css({
                        "text-align": "center"
                    });
                    outPut_1.bind("value").toDataColumn("col" + rngId);
                    return outPut_1;
                })();
                cell.controlConstraint = {};
            }
        }]
        
    });
}

function doMsgClick(e) {
    var obj = e.control;
    for (var i = 1; i <= 4; i++) {
        app.lookup('grpTitle' + i).style.setClasses('card-title hidden');
        app.lookup('grpTitle' + i + 'Grid').visible = false;
    }
    obj.style.setClasses('card-title');
    app.lookup(obj.id + 'Grid').visible = true;
}

/*
 * 연계접수목록 page 오픈
 */
function openLinkPage(typeCd) {
    var data = {
        LINK_TYPE_CD: typeCd,
        RCPT_SE_CD: "11"
    };
    util.openMainMenu(app, "app/itgcm/casemng/uneart/linkRcptList", "연계접수목록", function(/*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "data": data
                });
                
                pcEmb.callAppMethod("reLoad", data);         
                           
            })
        } else {
            pcEmb.setAppProperties({
                "data": data
            });
            
            pcEmb.callAppMethod("reLoad", data);
        }
    });
}

/*
 * 아웃풋(optMore2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptMore2Click(e) {
    var optMore2 = e.control;
    
    var vcTabBrd = app.lookup("tabBrd");
    var vnSeltItem = vcTabBrd.getSelectedTabItem();
    var vnSeltItemId = vnSeltItem.id;
    
    if (vnSeltItemId == 1) { // 공지사항
        util.openMainMenu(app, "app/exam/demo/itgBrd/itgNtcBrd/itgNtcBrdList", "공지사항", function(pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    
                });
            }
        });
    } else if (vnSeltItemId == 2) { // 자료실
        util.openMainMenu(app, "app/exam/demo/itgBrd/itgLibBrd/itgLibBrdList", "자료실", function(pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    
                });
            }
        });
    } else if (vnSeltItemId == 3) { // 지역별정보공유
        util.openMainMenu(app, "app/exam/demo/itgBrd/itgRgnNtcBrd/itgRgnNtcBrdList", "지역별정보공유", function(pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    
                });
            }
        });
    } else if (vnSeltItemId == 4) { // 수신문서
        util.openMainMenu(app, "app/itgcms/wrksupt/docsr/DocRcptnList", "문서 수신함 목록", function(pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    
                });
            }
        });
    } else if (vnSeltItemId == 5) { // 내부메일 수신
        util.openMainMenu(app, "app/itgcms/wrksupt/docsr/DocRcptnList", "문서 수신함 목록", function(pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    
                });
            }
        });
    }
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 사례진행상태
 */
function onGrpItem11Click(e){
    var grpItem11 = e.control;
    var cId = e.control.id;
    var sttsTypeSeCd = "";
    var sttsSeCd = "";
    if(cId == "grpItem11"){ // 등록
        sttsTypeSeCd = "01";
        sttsSeCd     = "01";
    } else if(cId == "grpItem12"){  // 계획
        sttsTypeSeCd = "01";
        sttsSeCd     = "02";
    } else if(cId == "grpItem13"){  // 실행
        sttsTypeSeCd = "01";
        sttsSeCd     = "03";
    } else if(cId == "grpItem14"){  // 종결신청
        sttsTypeSeCd = "01";
        sttsSeCd     = "12";
    } else if(cId == "grpItem15"){  // 사후관리
        sttsTypeSeCd = "03";
        sttsSeCd     = "06";
    } else if(cId == "grpItem16"){  // 사례종결
        sttsTypeSeCd = "04";
        sttsSeCd     = "08";
    }
    var menuNo = app.lookup("dmMenuNo").getValue("MENU_NO");
    var data = {
        STTS_TYPE_SE_CD: sttsTypeSeCd,
        STTS_SE_CD: sttsSeCd
    };
    util.openMainMenu(app, "app/itgcm/casemng/case/caseInqList", "사례등록관리", function(pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "data": data
                });
            })
        } else {
            pcEmb.setAppProperties({
                "data": data
            });
        }
    }, menuNo);
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp12Click(e){
    var grp12 = e.control;
    
    var linkTypeCd = "01"; // 여가부 내부 연계
    openLinkPage(linkTypeCd);
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp13Click(e){
    var grp13 = e.control;
    // 복지부 연계
    util.openMainMenu(app, "app/itgcm/linkmng/outsd/linkOutsdMohwRqstRcptList", "복지부", function(/*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    
                });
            })
        } else {
            pcEmb.setAppProperties({
                
            });
        }
    });
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp14Click(e){
    var grp14 = e.control;
    
    var linkTypeCd = "06"; // 교육부연계
    openLinkPage(linkTypeCd);
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp15Click(e){
    var grp15 = e.control;
    
    var linkTypeCd = "05"; // 경찰청연계
    openLinkPage(linkTypeCd);   
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp16Click(e){
    var grp16 = e.control;
    
    //var linkTypeCd = "04"; // 병무청연계
    //openLinkPage(linkTypeCd);
    util.openMainMenu(app, "app/itgcm/linkmng/outsd/linkOutsdMmaRqstRcptList", "병무청", function(/*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    
                });
            })
        } else {
            pcEmb.setAppProperties({
                
            });
        }
    });
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){
    var grdList = e.control;
    
    var vsCityNm = util.Grid.getCellValue(app, "grdList", "CITY_NM");    
    app.lookup("optRightItemTitle").value = vsCityNm;
    
    // 표현을 위한 임시작업
    var vsNewVal = util.Grid.getCellValue(app, "grdList", "CITY_CNT0");
    var vsIngVal = util.Grid.getCellValue(app, "grdList", "CITY_CNT1");
    var vsEndVal = util.Grid.getCellValue(app, "grdList", "CITY_CNT2");
    var vsRateVal = util.Grid.getCellValue(app, "grdList", "CITY_CNT3");
    
    app.lookup("optRightSubTitle1").value = Math.round(vsNewVal);
    app.lookup("optRightSubTitle2").value = Math.round(vsIngVal);
    app.lookup("optRightSubTitle3").value = Math.round(vsEndVal);   
    
    app.lookup("optRightRate").value = vsRateVal;
    
}

exports.reload = function(psUnitCd){
    if(psUnitCd){
        var initValue = psUnitCd;
        untTaskwkSeCd = initValue["UNT_TASKWK_SE_CD"];
    }
    onBodyLoad();
}

/*
 * 지역별 실적현황 데이터 셋팅
 */
function orgnResultSet(){
    var dsRgnList = app.lookup("dsRgnList");
    var dsList = app.lookup("dsList");
    var dsList3 = app.lookup("dsList3");
    dsList3.clearData();
    var allRegSum = 0; // 신규전체합계
    var allPrgrsSum = 0; // 진행전체합계
    var allTrmnSum = 0; // 종료전체합계
    var allSum = 0; //전체합계
    var allCompleteRate = 0; // 전체완료율
    
    for(var i = 0; i < dsRgnList.getRowCount(); i++){
        var rgnNm = dsRgnList.getValue(i, "ADDTNG_MNG_VALUE1");
        var rgnCd = dsRgnList.getValue(i, "ADDTNG_MNG_VALUE2");
        var sColNm = "PRFMNC_";
        var eColNm = "_NOCS";
        var regColNm = sColNm + rgnCd + "_REG" + eColNm;
        var prgrsColNm = sColNm + rgnCd + "_PRGRS" + eColNm;
        var trmnColNm = sColNm + rgnCd + "_TRMN" + eColNm;
        var regCnt = ValueUtil.fixNumber(dsList.getValue(0, regColNm));
        var prgrsCnt = ValueUtil.fixNumber(dsList.getValue(0, prgrsColNm));
        var trmnCnt = ValueUtil.fixNumber(dsList.getValue(0, trmnColNm));
        var allCnt = ValueUtil.fixNumber(regCnt + prgrsCnt + trmnCnt);
        
        allRegSum = allRegSum + regCnt;
        allPrgrsSum = allPrgrsSum + prgrsCnt;
        allTrmnSum = allTrmnSum + trmnCnt;
        
        var completeRate = 0;
        if(allCnt > 0 ){
            completeRate = Math.round(trmnCnt / allCnt * 100);
        }

        var newRowData = {
            "CITY_CD": rgnCd,
            "CITY_NM": rgnNm,
            "CITY_CNT0": regCnt, // 신규 건수
            "CITY_CNT1": prgrsCnt, // 진행 건수
            "CITY_CNT2": trmnCnt, // 종료 건수
            "CITY_CNT3": completeRate // 완료율
        };
        dsList3.insertRowData(i, true, newRowData);
    }
    dsList3.setSort("CITY_NM");
    var allCompleteRate = 0;
    allSum = ValueUtil.fixNumber(allRegSum + allPrgrsSum + allTrmnSum);
    if(allSum > 0){
        allCompleteRate = Math.round(allTrmnSum / allSum * 100);
    }
    var allCntData = {
        "CITY_CD": "total",
        "CITY_NM": "전체",
        "CITY_CNT0": allRegSum, // 신규 건수
        "CITY_CNT1": allPrgrsSum, // 진행 건수
        "CITY_CNT2": allTrmnSum, // 종료 건수
        "CITY_CNT3": allCompleteRate // 완료율
    }
    dsList3.insertRowData(0, false, allCntData);
    dsList3.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED );
    app.lookup("grdList").selectRows(0);
}

/*
 * 아웃풋(optMoreBrd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptMoreBrd2Click(e){
    var optMoreBrd2 = e.control;
    var vcTabBrd = app.lookup("tabBrd2");
    var vnSeltItem = vcTabBrd.getSelectedTabItem();
    var vnSeltItemId = vnSeltItem.id;
    if (vnSeltItemId == 1) { // 수신문서
        util.openMainMenu(app, "app/itgcms/wrksupt/docsr/DocRcptnList", "문서 수신함 목록", function(pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    
                });
            }
        });
    } else if (vnSeltItemId == 2) { // 내부메일 수신
        util.openMainMenu(app, "app/itgcms/wrksupt/docsr/InnerEmlRcptnList", "수신메일함", function(pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    
                });
            }
        });
    }
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 * 공지사항
 */
function onGrd2RowDblclick(e){
    var grd2 = e.control;
    var dsNotice = app.lookup("dsNotice");
    var vnRowIdx = util.Grid.getIndex(app, "grd2");
    var vnBrdSeq = dsNotice.getValue(vnRowIdx, "UNITY_BBSCTT_ESNTAL_NO");
    var voInfo = {
            BBSCTT_TYPE_SE_CD: "001", // 공지사항 게시판 유형코드
            TASKWK_SE_CD: untTaskwkSeCd, // 단위업무 구분코드
            BBSCTT_ESNTAL_NO: vnBrdSeq, // 게시글 고유번호
            type: "READ"
        }
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgNtcBrd/itgNtcBrdList", "공지사항", function(/*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    
                });
                pcEmb.callAppMethod("mainCall", voInfo);
            })
        } else {
            pcEmb.setAppProperties({
                
            });
            pcEmb.callAppMethod("mainCall", voInfo);
        }
        
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd7RowDblclick(e){
    var grd7 = e.control;
    var dsReference = app.lookup("dsReference");
    var vnRowIdx = util.Grid.getIndex(app, "grd7");
    var vnBrdSeq = dsReference.getValue(vnRowIdx, "UNITY_BBSCTT_ESNTAL_NO");
    var voInfo = {
            BBSCTT_TYPE_SE_CD: "002", // 자료실 게시판 유형코드.
            TASKWK_SE_CD: untTaskwkSeCd, // 단위업무 구분코드
            BBSCTT_ESNTAL_NO: vnBrdSeq, // 게시글 고유번호
            type: "READ"
        }
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgLibBrd/itgLibBrdList", "자료실", function(/*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    
                });
                pcEmb.callAppMethod("mainCall", voInfo);
            })
        } else {
            pcEmb.setAppProperties({
                
            });
            pcEmb.callAppMethod("mainCall", voInfo);
        }
        
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd3RowDblclick(e){
    var grd3 = e.control;
    var dsRgnNtc = app.lookup("dsRgnNtc");
    var vnRowIdx = util.Grid.getIndex(app, "grd3");
    var vnBrdSeq = dsRgnNtc.getValue(vnRowIdx, "UNITY_BBSCTT_ESNTAL_NO");
    var voInfo = {
            BBSCTT_TYPE_SE_CD: "003", // 지역별정보공유 게시판 유형코드.
            TASKWK_SE_CD: untTaskwkSeCd, // 단위업무 구분코드
            BBSCTT_ESNTAL_NO: vnBrdSeq, // 게시글 고유번호
            type: "READ"
        }
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgRgnNtcBrd/itgRgnNtcBrdList", "지역별정보공유", function(/*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    
                });
                pcEmb.callAppMethod("mainCall", voInfo);
            })
        } else {
            pcEmb.setAppProperties({
                
            });
            pcEmb.callAppMethod("mainCall", voInfo);
        }
        
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd8RowDblclick(e){
    var grd8 = e.control;
    var voRowData = util.Grid.getDataRow(app, "grd8").getRowData();
    util.openMainMenu(app, "app/itgcms/wrksupt/docsr/DocRcptnList", "문서 수신함 목록", function(/*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    
                });
                pcEmb.callAppMethod("mainCall", voRowData);
            })
        } else {
            pcEmb.setAppProperties({
                
            });
            pcEmb.callAppMethod("mainCall", voRowData);
        }
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd9RowDblclick(e){
    var grd9 = e.control;
    var voRowData = util.Grid.getDataRow(app, "grd9").getRowData();
    util.openMainMenu(app, "app/itgcms/wrksupt/docsr/InnerEmlRcptnList", "수신메일함", function(/*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    
                });
                pcEmb.callAppMethod("mainCall", voRowData);
            })
        } else {
            pcEmb.setAppProperties({
                
            });
            pcEmb.callAppMethod("mainCall", voRowData);
        }
    });
}

/*
 * "0" 아웃풋(optRightRate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptRightRateClick(e){
    var optRightRate = e.control;
    if(userId == "piko111" || userId == "ailoveu2001"){
        util.Submit.send(app, "subEduLink", function(pbSuccess) {
        
        });
    }
}

/*
 * 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    util.Submit.send(app, "subSelectCaseCnt", function(pbSuccess) {
        console.log("LAST_MDFCN_DT = ", app.lookup("dmCase").getValue("LAST_MDFCN_DT"));
        app.lookup("optSubTitle1").value = app.lookup("dmCase").getValue("LAST_MDFCN_DT");
        util.Control.redraw(app, "grpCont1");
    });
}
