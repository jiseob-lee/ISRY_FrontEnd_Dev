/************************************************
 * @파일명 : OrganizationDetailManage1_2.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 2. 7. 오후 5:54:41
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var atfino = "";

var oTap1 = ""; // 탭index
var oInstNo = ""; // 탭 기관번호
var oCenterCd = ""; // 탭 센터현황단위업무구분코드
var oInstType = ""; // 기관유형     
var oUntSysSeCd = ""; // 단위시스템구분코드
//=================================================================================
// [Function]
//=================================================================================     

// 행정정보시스템 - 직인 이미지
//var cmnSingleFile_1_1 = null;
//var cmnSingleFile_1_2 = null;

// 행정정보시스템 - 복지시설 신고증
//var cmnSingleFile_2_1 = null;
//var cmnSingleFile_2_2 = null;

// 이주배경청소년지원재단 - 지원신청서
var cmnSingleFile_3_1 = null;
var cmnSingleFile_3_2 = null;

// 이주배경청소년지원재단 - 운영계획서
var cmnSingleFile_4_1 = null;
var cmnSingleFile_4_2 = null;

// 이주배경청소년지원재단 - 법인현황및조직도
var cmnSingleFile_5_1 = null;
var cmnSingleFile_5_2 = null;

// 이주배경청소년지원재단 - 사업자등록증
var cmnSingleFile_6_1 = null;
var cmnSingleFile_6_2 = null;

// 이주배경청소년지원재단 - 교육이수증1
var cmnSingleFile_7_1 = null;
var cmnSingleFile_7_2 = null;

// 이주배경청소년지원재단 - 교육이수증2
var cmnSingleFile_8_1 = null;
var cmnSingleFile_8_2 = null;

// 이주배경청소년지원재단 - 서약서
var cmnSingleFile_9_1 = null;
var cmnSingleFile_9_2 = null;

// 이주배경청소년지원재단 - 이행보증보험
var cmnSingleFile_10_1 = null;
var cmnSingleFile_10_2 = null;

// 이주배경청소년지원재단 - 약정서
var cmnSingleFile_11_1 = null;
var cmnSingleFile_11_2 = null;

///**
// * 목록 데이터 조회 서브미션 호출
// * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
// */
//function doList(psStatus) {
//    
//    //조회 서브미션 호출
//    util.Submit.send(app, "subList", function(pbSuccess) {
//        if (pbSuccess) {
//            if (psStatus == "save") {
//                //갱신된 데이터가 조회되었습니다.
//                util.Msg.notify(app, "INF-M005");
//            } else {
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
//            }
//        }
//    });
//}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            //doList("save");
            //util.Msg.alert(app, "");
            app.close();
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var initValue = app.getHostProperty("initValue");
    var dmOrgCode = app.lookup("dmOrgCode");
    
    var paraCnValue = app.getAppProperty("PARA_CN");
    if(ValueUtil.isNull(paraCnValue)){
        dmOrgCode.setValue("orgCode", initValue.orgCode);    
    } else {
        dmOrgCode.setValue("orgCode", paraCnValue);    
    }
    
    
    var dsOrganization = app.lookup("dsOrganization");
    
    //var cmb2 = app.lookup("cmb2");
    //cmb2.value = "";
    
    // 기관 승인에서 상세 정보 조회하는 경우
    if(initValue != null){
        if (initValue.readOnly != null && initValue.readOnly == "1") {
            app.lookup("tab1").readOnly = true;
            app.lookup("btn2").visible = false; // 직인 관리
            app.lookup("btnSave").visible = false; // 저장
            app.lookup("btnDelete").visible = false; // 삭제
            app.lookup("btn3").visible = false; // 담당자 검색
            app.lookup("btn1").visible = false; // 기관명 검색
        }
    } else {
        app.lookup("btnDelete").visible = false; // 삭제
        app.lookup("btnClose").visible = false;  // 닫기
    }
    
    
    util.Submit.send(app, "subOrganizationDetail", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmOrgDetail = app.lookup("dmOrgDetail");
            
            if (dmOrgDetail.getValue("INST_NO") == null || dmOrgDetail.getValue("INST_NO") == "") {
                dmOrgDetail.setValue("INST_NO", dmOrgCode.getValue("orgCode"));
            }
            var comboBox_1 = app.lookup("cmb6");
            
            var dsAddrArea = app.lookup("dsAddrArea");
            var arr = dsAddrArea.getRowDataRanged();

            if(comboBox_1.getItems().length <= 0){
                for (var i = 0; i < arr.length; i++) {
                    comboBox_1.addItem(new cpr.controls.Item(
                        (arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" && arr[i]["SGG_NM"] != "*" ? " - " : "") + (arr[i]["SGG_NM"] == "*" ? "" : arr[i]["SGG_NM"])).trim(), arr[i]["SGG_CD"]
                    ));
                }
            }
            
            if (dmOrgDetail != null && dmOrgDetail.getValue("RGN_CD") != null && dmOrgDetail.getValue("RGN_CD") != "") {
                comboBox_1.value = dmOrgDetail.getValue("RGN_CD");
            }
            
            var unitCode = dmOrgDetail.getValue("UNT_TASKWK_SE_CD");
            
            //if (unitCode != null && (unitCode == "U04" || unitCode == "U05" || unitCode == "U06")) {
            //util.Tab.setVisibleTabItem(app, "tab1", 2, true); // 2:행정정보시스템
            //}
            
            if (unitCode != null && unitCode == "U09") {
                // 이충수 수석 요청 : 2023.07.04 기관 상세에서 이주배경 보이지 않도록 함. (이지섭 작업)
                //util.Tab.setVisibleTabItem(app, "tab1", 3, true); // 3:이주배경청소년지원재단
            }
            
            // 시도/시군구 값 세팅
            var cmb3 = app.lookup("cmb3"); // 기관 유형 콤보
            var cmb7 = app.lookup("cmb7"); // 시도 콤보
            var cmb8 = app.lookup("cmb8"); // 시군구 콤보
            
            // 센터현황작성여부 enable 셋팅
            if (cmb3.value == "5" || cmb3.value == "8") {
                if (unitCode == "U02" || unitCode == "U03" || unitCode == "U04" || unitCode == "U05" || unitCode == "U06") {
                    util.Control.setEnable(app, true, "rdb28");
                    onRdb28SelectionChange();
                }
            }
            
            // 시도, 시군구 콤보박스 초기값 세팅
            if (ValueUtil.isNull(cmb7.value))
                cmb7.selectItem(0);
            if (ValueUtil.isNull(cmb8.value))
                cmb8.selectItem(0);
            
            if (ValueUtil.isNull(dmOrgDetail.getValue("RJCT_CS_CN"))) {
                //util.Control.setVisible(app, false, ["opt26", "opt52", "opt124", "opt125"]);
                app.lookup("grp2").getLayout().setRowVisible(14, false);
            } else {
                //util.Control.setVisible(app, true, ["opt26", "opt52", "opt124", "opt125"]);
                app.lookup("grp2").getLayout().setRowVisible(14, true);
                
            }
            app.lookup("tab1").redraw();
            
            // 첨부 파일
            var atfino = dmOrgDetail.getValue("ATFINO");
            
            // 행정정보시스템 - 직인 이미지
            //cmnSingleFile_1_1 = app.lookup("cmnsinglefileupload2");
            //cmnSingleFile_1_2 = app.lookup("cmnsinglefileupload21");
            
            // 행정정보시스템 - 복지시설 신고증
            //cmnSingleFile_2_1 = app.lookup("cmnsinglefileupload22");
            //cmnSingleFile_2_2 = app.lookup("cmnsinglefileupload23");
            
            // 이주배경청소년지원재단 - 지원신청서
            cmnSingleFile_3_1 = app.lookup("cmnsinglefileupload3");
            cmnSingleFile_3_2 = app.lookup("cmnsinglefileupload11");
            
            // 이주배경청소년지원재단 - 운영계획서
            cmnSingleFile_4_1 = app.lookup("cmnsinglefileupload4");
            cmnSingleFile_4_2 = app.lookup("cmnsinglefileupload5");
            
            // 이주배경청소년지원재단 - 법인현황및조직도
            cmnSingleFile_5_1 = app.lookup("cmnsinglefileupload6");
            cmnSingleFile_5_2 = app.lookup("cmnsinglefileupload7");
            
            // 이주배경청소년지원재단 - 사업자등록증
            cmnSingleFile_6_1 = app.lookup("cmnsinglefileupload8");
            cmnSingleFile_6_2 = app.lookup("cmnsinglefileupload9");
            
            // 이주배경청소년지원재단 - 교육이수증1
            cmnSingleFile_7_1 = app.lookup("cmnsinglefileupload10");
            cmnSingleFile_7_2 = app.lookup("cmnsinglefileupload12");
            
            // 이주배경청소년지원재단 - 교육이수증2
            cmnSingleFile_8_1 = app.lookup("cmnsinglefileupload13");
            cmnSingleFile_8_2 = app.lookup("cmnsinglefileupload14");
            
            // 이주배경청소년지원재단 - 서약서
            cmnSingleFile_9_1 = app.lookup("cmnsinglefileupload15");
            cmnSingleFile_9_2 = app.lookup("cmnsinglefileupload16");
            
            // 이주배경청소년지원재단 - 이행보증보험
            cmnSingleFile_10_1 = app.lookup("cmnsinglefileupload17");
            cmnSingleFile_10_2 = app.lookup("cmnsinglefileupload18");
            
            // 이주배경청소년지원재단 - 약정서
            cmnSingleFile_11_1 = app.lookup("cmnsinglefileupload19");
            cmnSingleFile_11_2 = app.lookup("cmnsinglefileupload20");
            
            //cmnSingleFile_1_1.setAppProperty("atcmflClNm", "행정정보시스템 직인 이미지");
            //cmnSingleFile_1_2.setAppProperty("atcmflClNm", "행정정보시스템 직인 이미지");
            //cmnSingleFile_2_1.setAppProperty("atcmflClNm", "행정정보시스템 복지시설 신고증");
            //cmnSingleFile_2_2.setAppProperty("atcmflClNm", "행정정보시스템 복지시설 신고증");
            cmnSingleFile_3_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 지원신청서");
            cmnSingleFile_3_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 지원신청서");
            cmnSingleFile_4_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 운영계획서");
            cmnSingleFile_4_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 운영계획서");
            cmnSingleFile_5_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 법인현황및조직도");
            cmnSingleFile_5_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 법인현황및조직도");
            cmnSingleFile_6_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 사업자등록증");
            cmnSingleFile_6_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 사업자등록증");
            cmnSingleFile_7_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 교육이수증1");
            cmnSingleFile_7_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 교육이수증1");
            cmnSingleFile_8_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 교육이수증2");
            cmnSingleFile_8_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 교육이수증2");
            cmnSingleFile_9_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 서약서");
            cmnSingleFile_9_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 서약서");
            cmnSingleFile_10_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 이행보증보험");
            cmnSingleFile_10_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 이행보증보험");
            cmnSingleFile_11_1.setAppProperty("atcmflClNm", "이주배경청소년지원재단 약정서");
            cmnSingleFile_11_2.setAppProperty("atcmflClNm", "이주배경청소년지원재단 약정서");
            
            if (atfino != null && atfino != "") {
                //cmnSingleFile_1_1.setAppProperty("atfino", atfino);
                //cmnSingleFile_1_2.setAppProperty("atfino", atfino);
                //cmnSingleFile_2_1.setAppProperty("atfino", atfino);
                //cmnSingleFile_2_2.setAppProperty("atfino", atfino);
                cmnSingleFile_3_1.setAppProperty("atfino", atfino);
                cmnSingleFile_3_2.setAppProperty("atfino", atfino);
                cmnSingleFile_4_1.setAppProperty("atfino", atfino);
                cmnSingleFile_4_2.setAppProperty("atfino", atfino);
                cmnSingleFile_5_1.setAppProperty("atfino", atfino);
                cmnSingleFile_5_2.setAppProperty("atfino", atfino);
                cmnSingleFile_6_1.setAppProperty("atfino", atfino);
                cmnSingleFile_6_2.setAppProperty("atfino", atfino);
                cmnSingleFile_7_1.setAppProperty("atfino", atfino);
                cmnSingleFile_7_2.setAppProperty("atfino", atfino);
                cmnSingleFile_8_1.setAppProperty("atfino", atfino);
                cmnSingleFile_8_2.setAppProperty("atfino", atfino);
                cmnSingleFile_9_1.setAppProperty("atfino", atfino);
                cmnSingleFile_9_2.setAppProperty("atfino", atfino);
                cmnSingleFile_10_1.setAppProperty("atfino", atfino);
                cmnSingleFile_10_2.setAppProperty("atfino", atfino);
                cmnSingleFile_11_1.setAppProperty("atfino", atfino);
                cmnSingleFile_11_2.setAppProperty("atfino", atfino);
                
                //cmnSingleFile_1_1.callAppMethod("getFiles");
                //cmnSingleFile_1_2.callAppMethod("getFiles");
                //cmnSingleFile_2_1.callAppMethod("getFiles");
                //cmnSingleFile_2_2.callAppMethod("getFiles");
                cmnSingleFile_3_1.callAppMethod("getFiles");
                cmnSingleFile_3_2.callAppMethod("getFiles");
                cmnSingleFile_4_1.callAppMethod("getFiles");
                cmnSingleFile_4_2.callAppMethod("getFiles");
                cmnSingleFile_5_1.callAppMethod("getFiles");
                cmnSingleFile_5_2.callAppMethod("getFiles");
                cmnSingleFile_6_1.callAppMethod("getFiles");
                cmnSingleFile_6_2.callAppMethod("getFiles");
                cmnSingleFile_7_1.callAppMethod("getFiles");
                cmnSingleFile_7_2.callAppMethod("getFiles");
                cmnSingleFile_8_1.callAppMethod("getFiles");
                cmnSingleFile_8_2.callAppMethod("getFiles");
                cmnSingleFile_9_1.callAppMethod("getFiles");
                cmnSingleFile_9_2.callAppMethod("getFiles");
                cmnSingleFile_10_1.callAppMethod("getFiles");
                cmnSingleFile_10_2.callAppMethod("getFiles");
                cmnSingleFile_11_1.callAppMethod("getFiles");
                cmnSingleFile_11_2.callAppMethod("getFiles");
            }
            
            var dmRestArea = app.lookup("dmRestArea");
            
            if(ValueUtil.isNull(paraCnValue)){
                dmRestArea.setValue("INST_NO", initValue.orgCode);
            } else {
                dmRestArea.setValue("INST_NO", paraCnValue);
            }
            onTab1SelectionChange();
        }
    });
    if (ValueUtil.isNull(app.lookup("dmOrgDetail").getValue("CNTER_PRECON_WRT_YN"))) {
        app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
    }
    oInstNo = app.lookup("dmOrgCode").getValue("orgCode"); // 기관번호 SET            
    
}

/*
 * "선택하기" 아웃풋(opt27)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt27Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Output
     */
    var opt27 = e.control;
    
    //var orgCode = ""; //dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INST_NO");
    var dmOrgDetail = app.lookup("dmOrgDetail");
    var orgCode = dmOrgDetail.getValue("INST_NO");
    var orgName = dmOrgDetail.getValue("INST_NM");
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationUnitSystem", "기관 단위 시스템 관리", 435, 560, function(e) {
        
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
        util.Submit.send(app, "subOrganizationDetail", function(pbSuccess) {
            if (pbSuccess) {
                
                //var unitCode = dmOrgDetail.getValue("UNIT_CODE");
                
                if (returnValue != null) {
                    var tmpArr = returnValue.indexOf("|") > -1 ? returnValue.split("|") : new Array(3);
                    var unitCode = tmpArr[0];
                    var unitName = tmpArr[1];
                    var unitCount = tmpArr[2];
                    
                    dmOrgDetail.setValue("UNIT_NM", unitName);
                    dmOrgDetail.setValue("UNIT_COUNT", Number(unitCount));
                    
                    //if (unitCode != null && (unitCode.indexOf(",4,") > -1 || unitCode.indexOf(",5,") > -1 || unitCode.indexOf(",6,") > -1)) {
                    //util.Tab.setVisibleTabItem(app, "tab1", 2, true);
                    //} else {
                    //util.Tab.setVisibleTabItem(app, "tab1", 2, false);
                    //}
                    
                    if (unitCode != null && unitCode.indexOf(",9,") > -1) {
                        //util.Tab.setVisibleTabItem(app, "tab1", 3, true);
                    } else {
                        util.Tab.setVisibleTabItem(app, "tab1", 3, false);
                    }
                }
                app.lookup("tab1").redraw();
            }
        });
        
    }, {
        "orgCode": orgCode,
        "orgName": orgName
    });
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddrClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.SearchInput
     */
    var searchinputAddr = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
        }
    });
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    app.close();
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 기관상세관리 저장버튼
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    // 추가기본정보
    var dmAddtngBassInfo = app.lookup("dmAddtngBassInfo");
    dmAddtngBassInfo.setValue("oInstNo", oInstNo);
    dmAddtngBassInfo.setValue("CNTER_PRECON_UNT_TASKWK_SE_CD", oUntSysSeCd); // 센터현황단위업무구분코드  
    
    // 설치및위탁정보
    var dmInstlCnsgnInfo = app.lookup("dmInstlCnsgnInfo");
    dmInstlCnsgnInfo.setValue("oInstNo", oInstNo);
    dmInstlCnsgnInfo.setValue("CNTER_PRECON_UNT_TASKWK_SE_CD", oUntSysSeCd); // 센터현황단위업무구분코드        
    
    // 시설정보
    var dmFcltyInfo = app.lookup("dmFcltyInfo");
    dmFcltyInfo.setValue("oInstNo", oInstNo);
    dmFcltyInfo.setValue("CNTER_PRECON_UNT_TASKWK_SE_CD", oUntSysSeCd); // 센터현황단위업무구분코드
    if (app.lookup("cbx3").checked) {
        dmFcltyInfo.setValue("SNGA_BLDG_YN", "Y");
    } else {
        dmFcltyInfo.setValue("SNGA_BLDG_YN", "N");
    }
    if (app.lookup("cbx5").checked) {
        dmFcltyInfo.setValue("FCLTY_ETC_CN", "Y");
    } else {
        dmFcltyInfo.setValue("FCLTY_ETC_CN", "N");
    }
    
    // 운영정보
    var dmAddtngBassInfo = app.lookup("dmAddtngBassInfo");
    dmAddtngBassInfo.setValue("oInstNo", oInstNo);
    dmAddtngBassInfo.setValue("CNTER_PRECON_UNT_TASKWK_SE_CD", oUntSysSeCd); // 센터현황단위업무구분코드
    
    // 청소년상담전화1388
    var dmYngbgs1388 = app.lookup("dmYngbgs1388");
    dmYngbgs1388.setValue("oInstNo", oInstNo);
    dmYngbgs1388.setValue("CNTER_PRECON_UNT_TASKWK_SE_CD", oUntSysSeCd); // 센터현황단위업무구분코드
    
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    
    /** @type cpr.controls.ComboBox */
    var cmb13 = app.lookup("cmb13");
    var selIndex = cmb13.getSelectedIndices();
    
    var aprvSttsSeCd = dmOrgDetail.getValue("APRV_STTS_SE_CD");
    
    if (aprvSttsSeCd == "1") {
        util.Msg.alert(app, "승인요청 중인 기관은 수정 할 수 없습니다.");
        return;
    }
    
    var ipb4 = app.lookup("ipb4");
    
    if (ipb4.value == null || ipb4.value == "") {
        util.Msg.alert(app, "기관명을 입력해주시기 바랍니다.");
        return;
    }
    
    if (selIndex.length == 0) {
        util.Msg.alert(app, "단위 시스템을 선택해주시기 바랍니다.");
        return;
    }
    
    var cmb3 = app.lookup("cmb3");
    selIndex = cmb3.getSelectedIndices();
    
    if (selIndex.length == 0) {
        util.Msg.alert(app, "기관 유형을 선택해주시기 바랍니다.");
        return;
    }
    
    if (ValueUtil.isNull(dmOrgDetail.getValue("UP_INST_NO"))){
        util.Msg.alert(app, "상위 기관을 입력해주시기 바랍니다.");
        return;
    }
    
    if (ValueUtil.isNull(dmOrgDetail.getValue("UP_APRV_INST_NO"))){
        util.Msg.alert(app, "상위 승인기관을 입력해주시기 바랍니다.");
        return;
    }
    
    if (dmOrgDetail.getValue("RSFR_INST_YN") == null || dmOrgDetail.getValue("RSFR_INST_YN") == "") {
        util.Msg.alert(app, "자원제공주체 여부를 선택해주시기 바랍니다.");
        return;
    }
    
    if (dmOrgDetail.getValue("BPLC_ZIP") == null || dmOrgDetail.getValue("BPLC_ZIP") == "" ||
        dmOrgDetail.getValue("BPLC_PST_ADDR") == null || dmOrgDetail.getValue("BPLC_PST_ADDR") == ""
    ) {
        util.Msg.alert(app, "사업장 주소를 입력해주시기 바랍니다.");
        return;
    }
    
    var cmb7 = app.lookup("cmb7"); // 시도 콤보
    var cmb8 = app.lookup("cmb8"); // 시군구 콤보
    
    if (cmb7.value == "0") {
        util.Msg.alert(app, "시도를 선택해주시기 바랍니다.");
        return;
    }
    
    if (cmb8.value == "0") {
        util.Msg.alert(app, "시군구를 선택해주시기 바랍니다.");
        return;
    }
    
    var ipb1 = app.lookup("ipb1");
    if (ipb1.value == null || ipb1.value == "") {
        util.Msg.alert(app, "대표자명을 입력해주시기 바랍니다.");
        return;
    }
    
    var ipb2 = app.lookup("cmntelno1"); // 대표 전화번호
    if (ipb2.value == null || ipb2.value == "") {
        util.Msg.alert(app, "대표 전화번호를 입력해주시기 바랍니다.");
        return;
    } else {
        if (!util.Validator.isTelNo(ipb2.value)) {
            util.Msg.alert(app, "대표 전화번호가 유효하지 않습니다.");
            return;
        }
    }
    
    var ipb8 = app.lookup("cmntelno2"); // 대표 팩스번호
    if (ipb8.value != null && ipb8.value != "") {
        if (!util.Validator.isTelNo(ipb8.value)) {
            util.Msg.alert(app, "대표 팩스번호가 유효하지 않습니다.");
            return;
        }
    }
    
    var ipb13 = app.lookup("cmntelno4"); // 담당자 전화번호
    if (ipb13.value != null && ipb13.value != "") {
        if (!util.Validator.isTelNo(ipb13.value)) {
            util.Msg.alert(app, "담당자 전화번호가 유효하지 않습니다.");
            return;
        }
    }
    
    var ipb14 = app.lookup("cmntelno3"); // 담당자 휴대전화번호
    if (ipb14.value != null && ipb14.value != "") {
        if (!util.Validator.isTelNo(ipb14.value)) {
            util.Msg.alert(app, "담당자 휴대전화번호가 유효하지 않습니다.");
            return;
        }
    }
    
    var ipb3 = app.lookup("cmnemailaddr1"); // 담당자 이메일 주소
    if (ipb3.value != null && ipb3.value != "") {
        if (!util.Validator.emailCheck(ipb3.value)) {
            util.Msg.alert(app, "담당자 이메일 주소가 유효하지 않습니다.");
            return;
        }
    }
    
    var ipb11 = app.lookup("ipb11"); // 담당자 이메일 주소
    if (ipb11.value != null && ipb11.value != "") {
        if (!util.Validator.isURL(ipb11.value)) {
            util.Msg.alert(app, "기관 홈페이지 URL이 유효하지 않습니다.");
            return;
        }
    }
    
    if (dmOrgDetail.getValue("CNSGN_YMD") != null && dmOrgDetail.getValue("CNSGN_YMD") != "" &&
        dmOrgDetail.getValue("APLCN_END_YMD") != null && dmOrgDetail.getValue("APLCN_END_YMD") != "") {
        if (dmOrgDetail.getValue("CNSGN_YMD") > dmOrgDetail.getValue("APLCN_END_YMD")) {
            util.Msg.alert(app, "기관 위탁일자는 적용 종료일보다 클 수 없습니다.");
            return;
        }
    }
    
    if (dmOrgDetail.getValue("APLCN_BGNG_YMD") != null && dmOrgDetail.getValue("APLCN_BGNG_YMD") != "" &&
        dmOrgDetail.getValue("APLCN_END_YMD") != null && dmOrgDetail.getValue("APLCN_END_YMD") != "") {
        if (dmOrgDetail.getValue("APLCN_BGNG_YMD") > dmOrgDetail.getValue("APLCN_END_YMD")) {
            util.Msg.alert(app, "적용 시작일은 적용 종료일보다 클 수 없습니다.");
            return;
        }
    }
    
    //var cmb13 = app.lookup("cmb13"); // 단위 시스템
    //var unitCode = cmb13.value;
    //if (unitCode != null && (unitCode == "U04" || unitCode == "U05" || unitCode == "U06")) {
    //var dmRestArea = app.lookup("dmRestArea");
    //var rprsvNmEncpt = dmRestArea.getValue("RPRSV_NM_ENCPT"); // 기관장 성함
    //var jikimiMbrYn = dmRestArea.getValue("JIKIMI_MBR_YN"); // 한터협 회원 여부
    //if (rprsvNmEncpt == null || rprsvNmEncpt == "") {
    //util.Msg.alert(app, "행정정보시스템 탭의 기관장 성함을 입력해주시기 바랍니다.");
    //return;
    //}
    //if (jikimiMbrYn == null || jikimiMbrYn == "") {
    //util.Msg.alert(app, "행정정보시스템 탭의 한터협 회원 여부를 선택해주시기 바랍니다.");
    //return;
    //}
    //}
    
    //추가정보 validation 체크 20220919 Hee Sung Yoon
    if (app.lookup("dmOrgDetail").getValue("CNTER_PRECON_WRT_YN") == "Y") {
        var val = app.lookup("cmb13").value;
        var oInstType = app.lookup("cmb3").value;
        if ((oInstType == "5" || oInstType == "8") && !!val) { // 5:시도수행기관 8:시군구수행기관
            if (val == "U02" || val == "U03" || val == "U04" || val == "U05" || val == "U06") {
                // 추가 기본정보
                if (val == "U03") { // 학교밖청소년지원센터
                    //if(app.lookup("rdb4").value == ""){
                    if (ValueUtil.isNull(app.lookup("rdb4").value)) {
                        util.Msg.alert(app, "추가기본정보탭의 학교밖 청소년 지원에 관한 조례제정 여부를 선택해주시기 바랍니다.");
                        return;
                    } else {
                        if (app.lookup("rdb4").value == "Y") {
                            if (app.lookup("dti6").value == "") {
                                util.Msg.alert(app, "추가기본정보탭의 조례시행일자를 선택해주시기 바랍니다.");
                                return;
                            }
                        }
                    }
                }
                
                // 설치 및 위탁정보
                if (val == "U04" || val == "U05") {
                    if (app.lookup("cmb5").value == "") {
                        util.Msg.alert(app, "설치 및 위탁정보탭의 시설유형을 선택해주시기 바랍니다.");
                        return;
                    }
                }
                if (app.lookup("cmb15").value == "01") { // 지자체
                    if (ValueUtil.isNull(app.lookup("ipb28").value)) { //설치기관명
                        util.Msg.alert(app, "설치 및 위탁정보탭의 설치기관명을 입력해주시기 바랍니다.");
                        return;
                    }
                    if (ValueUtil.isNull(app.lookup("dti7").value)) { //설치일자  
                        util.Msg.alert(app, "설치 및 위탁정보탭의 설치일자를 선택해주시기 바랍니다.");
                        return;
                    }
                    var cmbVal = app.lookup("cmb16").value;
                    if (ValueUtil.isNull(cmbVal)) { //운영방법
                        util.Msg.alert(app, "설치 및 위탁정보탭의 운영방법을 선택해주시기 바랍니다.");
                        return;
                    }
                    if (cmbVal == "04") { //운영방법
                        if (ValueUtil.isNull(app.lookup("cmb17").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 운영방법을 선택해주시기 바랍니다.");
                            return;
                        }
                    }
                    if (cmbVal == "02" || cmbVal == "03" || cmbVal == "04") {
                        if (ValueUtil.isNull(app.lookup("ipb29").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 위탁기관명을 입력해주시기 바랍니다.");
                            return;
                        }
                        if (ValueUtil.isNull(app.lookup("dti9").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 위탁일자를 선택해주시기 바랍니다.");
                            return;
                        }
                    }
                }
                if (val == "U04" || val == "U05" || val == "U06") { // 청소년쉼터, 자립지원관, 회복지원시설
                    if (app.lookup("cmb15").value == "02") { // 민간(신고)
                        if (ValueUtil.isNull(app.lookup("ipb30").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 설치기관명을 입력해주시기 바랍니다.");
                            return;
                        }
                        if (ValueUtil.isNull(app.lookup("dti11").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 설치일자를 선택해주시기 바랍니다.");
                            return;
                        }
                        if (ValueUtil.isNull(app.lookup("cmb18").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 설치(신고)자를 선택해주시기 바랍니다.");
                            return;
                        }
                    }
                }
                if (val == "U03") { // 학교밖청소년지원센터
                    if (app.lookup("cmb15").value == "03") { // 지정
                        if (ValueUtil.isNull(app.lookup("ipb31").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 지정받은기관명을 입력해주시기 바랍니다.");
                            return;
                        }
                        if (ValueUtil.isNull(app.lookup("dti13").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 최초지정일자를 선택해주시기 바랍니다.");
                            return;
                        }
                        if (ValueUtil.isNull(app.lookup("cmb19").value)) {
                            util.Msg.alert(app, "설치 및 위탁정보탭의 지정방법을 선택해주시기 바랍니다.");
                            return;
                        }
                    }
                }
                
                // 시설정보
                if (ValueUtil.isNull(app.lookup("cmb20").value)) {
                    util.Msg.alert(app, "시설정보탭의 건물소유형태를 선택해주시기 바랍니다.");
                    return;
                }
                if (app.lookup("cmb20").value == "02") { // 임대
                    if (ValueUtil.isNull(app.lookup("cmb21").value)) {
                        util.Msg.alert(app, "시설정보탭의 건물소유형태를 선택해주시기 바랍니다.");
                        return;
                    }
                }
                if (val == "U04" || val == "U05" || val == "U06") { // 청소년쉼터, 자립지원관, 회복지원시설
                    if (app.lookup("cmb22").value == "99") {
                        if (ValueUtil.isNull(app.lookup("ipb37").value)) {
                            util.Msg.alert(app, "시설정보탭의 설치형태 기타내용을 입력해주시기 바랍니다.");
                            return;
                        }
                    }
                    if (app.lookup("cmb23").value == "99") {
                        if (ValueUtil.isNull(app.lookup("ipb39").value)) {
                            util.Msg.alert(app, "시설정보탭의 건물관리대장 기타내용을 입력해주시기 바랍니다.");
                            return;
                        }
                    }
                }
                if (val == "U02" || val == "U03") { // 청소년상담복지센터, 학교밖청소년지원센터
                    var dsYngbgsFclty = app.lookup("dsYngbgsFclty");
                    if (dsYngbgsFclty.getRowCount() > 0) {
                        for (var i = 0; i < dsYngbgsFclty.getRowCount(); i++) {
                            /*
                            if(ValueUtil.isNull(dsYngbgsFclty.getValue(i, "SAMENS_INOFAB_YNGBGS_FCLTY_SE_CD"))){
                                util.Msg.alert(app, "시설정보탭의 청소년시설구분을 선택해주시기 바랍니다.");
                                return;
                            }
                            */
                            if (dsYngbgsFclty.getValue(i, "CHK")) {
                                if (ValueUtil.isNull(dsYngbgsFclty.getValue(i, "YNGBGS_FCLTY_BLDG_NM"))) {
                                    util.Msg.alert(app, "시설정보탭의 청소년시설 건물명을 입력해주시기 바랍니다.");
                                    return;
                                }
                                if (dsYngbgsFclty.getValue(i, "SAMENS_INOFAB_YNGBGS_FCLTY_SE_CD") == "99") {
                                    if (ValueUtil.isNull(dsYngbgsFclty.getValue(i, "ETC_YNGBGS_FCLTY_CN"))) {
                                        util.Msg.alert(app, "시설정보탭의 기타청소년시설을 입력해주시기 바랍니다.");
                                        return;
                                    }
                                }
                            }
                            
                        }
                    }
                }
                var dsUseSpce = app.lookup("dsUseSpce");
                if (dsUseSpce.getRowCount() > 0) {
                    for (var i = 0; i < dsUseSpce.getRowCount(); i++) {
                        if (ValueUtil.isNull(dsUseSpce.getValue(i, "USE_SPCE_INFO_SE_CD"))) {
                            util.Msg.alert(app, "시설정보탭의 사용공간정보를 선택해주시기 바랍니다.");
                            return;
                        }
                        if (dsUseSpce.getValue(i, "USE_SPCE_INFO_SE_CD") == "99") {
                            if (ValueUtil.isNull(dsUseSpce.getValue(i, "USE_SPCE_INFO_ETC_CN"))) {
                                util.Msg.alert(app, "시설정보탭의 기타공간정보를 입력해주시기 바랍니다.");
                                return;
                            }
                        }
                        if (ValueUtil.isNull(dsUseSpce.getValue(i, "SNGA_USE_YN"))) {
                            util.Msg.alert(app, "시설정보탭의 단독사용여부를 선택해주시기 바랍니다.");
                            return;
                        }
                        if (ValueUtil.isNull(dsUseSpce.getValue(i, "USE_SPCE_CUNT"))) {
                            util.Msg.alert(app, "시설정보탭의 사용공간개수를 입력해주시기 바랍니다.");
                            return;
                        }
                        if (ValueUtil.isNull(dsUseSpce.getValue(i, "USE_SPCE_AR_VALUE"))) {
                            util.Msg.alert(app, "시설정보탭의 사용공간면적을 입력해주시기 바랍니다.");
                            return;
                        }
                        if (val == "U04" || val == "U05" || val == "U06") { // 청소년쉼터, 자립지원관, 회복지원시설
                            if (dsUseSpce.getValue(i, "USE_SPCE_INFO_SE_CD") == "01") { // 침실
                                if (ValueUtil.isNull(dsUseSpce.getValue(i, "BRM_AVRG_ACPTNC_NOPE"))) {
                                    util.Msg.alert(app, "시설정보탭의 침실당 평균 수용인원을 입력해주시기 바랍니다.");
                                    return;
                                }
                            }
                        }
                    }
                }
                if (val == "U04") { // 쉼터
                    var dsUseSpceInfo = app.lookup("dsUseSpceInfo");
                    if (dsUseSpceInfo.getRowCount() > 0) {
                        for (var i = 0; i < dsUseSpceInfo.getRowCount(); i++) {
                            if (ValueUtil.isNull(dsUseSpceInfo.getValue(i, "CAR_INFO_SE_CD"))) {
                                util.Msg.alert(app, "시설정보탭의 차량종류를 선택해주시기 바랍니다.");
                                return;
                            }
                            if (dsUseSpceInfo.getValue(i, "CAR_INFO_SE_CD") == "99") {
                                if (ValueUtil.isNull(dsUseSpceInfo.getValue(i, "CAR_INFO_ETC_CN"))) {
                                    util.Msg.alert(app, "시설정보탭의 차량종류-기타를 입력해주시기 바랍니다.");
                                    return;
                                }
                            }
                        }
                    }
                }
                if (val == "U03") { // 학교밖
                    if (ValueUtil.isNull(app.lookup("rdb5").value)) {
                        util.Msg.alert(app, "시설정보탭의 학교밖청소년전용공간 설치여부를 선택해주시기 바랍니다.");
                        return;
                    }
                    if (app.lookup("rdb5").value == "Y") {
                        var dsOschlYngbgsPrvuseSpace = app.lookup("dsOschlYngbgsPrvuseSpace");
                        if (dsOschlYngbgsPrvuseSpace.getRowCount() == 0) {
                            util.Msg.alert(app, "시설정보탭의 학교밖청소년전용공간을 입력해주시기 바랍니다.");
                            return;
                        } else {
                            for (var i = 0; i < dsOschlYngbgsPrvuseSpace.getRowCount(); i++) {
                                if (ValueUtil.isNull(dsOschlYngbgsPrvuseSpace.getValue(i, "IAGRTE_YMD"))) {
                                    util.Msg.alert(app, "시설정보탭의 학교밖청소년전용공간 개소일자를 선택해주시기 바랍니다.");
                                    return;
                                }
                                if (ValueUtil.isNull(dsOschlYngbgsPrvuseSpace.getValue(i, "PRVUSE_SPCE_INSTL_LC_SE_CD"))) {
                                    util.Msg.alert(app, "시설정보탭의 학교밖청소년전용공간 설치위치를 선택해주시기 바랍니다.");
                                    return;
                                }
                                if (ValueUtil.isNull(dsOschlYngbgsPrvuseSpace.getValue(i, "PRVUSE_SPCE_SPRT_SE_CD"))) {
                                    util.Msg.alert(app, "시설정보탭의 학교밖청소년전용공간 설치비지원을 선택해주시기 바랍니다.");
                                    return;
                                }
                                if (dsOschlYngbgsPrvuseSpace.getValue(i, "PRVUSE_SPCE_SPRT_SE_CD") == "99") {
                                    if (ValueUtil.isNull(dsOschlYngbgsPrvuseSpace.getValue(i, "PRVUSE_SPCE_SPRT_ETC_CN"))) {
                                        util.Msg.alert(app, "시설정보탭의 학교밖청소년전용공간 기타를 입력해주시기 바랍니다.");
                                        return;
                                    }
                                }
                            }
                        }
                    }
                }
                // 운영정보
                var dsOperHour = app.lookup("dsOperHour");
                if (dsOperHour.getRowCount() > 0) {
                    for (var i = 0; i < dsOperHour.getRowCount(); i++) {
                        if (dsOperHour.getValue(i, "WORK_HR_OPSY_YN") == "N") {
                            if (ValueUtil.isNull(dsOperHour.getValue(i, "WORK_BGNG_HR"))) {
                                util.Msg.alert(app, "운영정보탭의 시작시간을 입력해주시기 바랍니다.");
                                return;
                            }
                            if (ValueUtil.isNull(dsOperHour.getValue(i, "WORK_END_HR"))) {
                                util.Msg.alert(app, "운영정보탭의 종료시간을 입력해주시기 바랍니다.");
                                return;
                            }
                        }
                    }
                }
                if (val == "U02" || val == "U03") { // 청소년상담복지센터, 학교밖청소년지원센터
                    var dsBrofaOper = app.lookup("dsBrofaOper");
                    if (dsBrofaOper.getRowCount() > 0) {
                        for (var i = 0; i < dsBrofaOper.getRowCount(); i++) {
                            if (ValueUtil.isNull(dsBrofaOper.getValue(i, "BROFA_NM"))) {
                                util.Msg.alert(app, "운영정보탭의 분소명을 입력해주시기 바랍니다.");
                                return;
                            }
                            if (ValueUtil.isNull(dsBrofaOper.getValue(i, "BROFA_OPER_CS_CN"))) {
                                util.Msg.alert(app, "운영정보탭의 분소운영사유를 입력해주시기 바랍니다.");
                                return;
                            }
                        }
                    }
                }
                
                // 1388
                if (val == "U02") { // 청소년상담복지센터
                    if (app.lookup("rdb7").value == "Y") {
                        if (ValueUtil.isNull(app.lookup("ipbYngbgsFcltyEtc28").value)) {
                            util.Msg.alert(app, "청소년상담전화1388탭의 전용회선번호를 입력해주시기 바랍니다.");
                            return;
                        }
                        if (ValueUtil.isNull(app.lookup("ipbYngbgsFcltyEtc29").value)) {
                            util.Msg.alert(app, "청소년상담전화1388탭의 전용회선수를 입력해주시기 바랍니다.");
                            return;
                        }
                    }
                    if (ValueUtil.isNull(app.lookup("rdb8").value)) {
                        util.Msg.alert(app, "청소년상담전화1388탭의 행정회선연결여부를 선택해주시기 바랍니다.");
                        return;
                    }
                    if (ValueUtil.isNull(app.lookup("rdb9").value)) {
                        util.Msg.alert(app, "청소년상담전화1388탭의 상담전화녹음을 선택해주시기 바랍니다.");
                        return;
                    }
                    if (ValueUtil.isNull(app.lookup("rdb10").value)) {
                        util.Msg.alert(app, "청소년상담전화1388탭의 발신번호확인을 선택해주시기 바랍니다.");
                        return;
                    }
                    if (ValueUtil.isNull(app.lookup("rdb11").value)) {
                        util.Msg.alert(app, "청소년상담전화1388탭의 전화상담실운영여부를 선택해주시기 바랍니다.");
                        return;
                    }
                    if (ValueUtil.isNull(app.lookup("rdb12").value)) {
                        util.Msg.alert(app, "청소년상담전화1388탭의 공통링고사용여부를 선택해주시기 바랍니다.");
                        return;
                    }
                    var dsOperHour1388 = app.lookup("dsOperHour1388");
                    if (dsOperHour1388.getRowCount() > 0) {
                        for (var i = 0; i < dsOperHour1388.getRowCount(); i++) {
                            if (dsOperHour1388.getValue(i, "WORK_HR_OPSY_YN") == "N") {
                                if (ValueUtil.isNull(dsOperHour1388.getValue(i, "WORK_BGNG_HR"))) {
                                    util.Msg.alert(app, "청소년상담전화1388탭의 시작시간을 입력해주시기 바랍니다.");
                                    return;
                                }
                                if (ValueUtil.isNull(dsOperHour1388.getValue(i, "WORK_END_HR"))) {
                                    util.Msg.alert(app, "청소년상담전화1388의 종료시간을 입력해주시기 바랍니다.");
                                    return;
                                }
                            }
                        }
                    }
                    var dsTpriRcvr1388 = app.lookup("dsTpriRcvr1388");
                    if (dsTpriRcvr1388.getRowCount() > 0) {
                        for (var i = 0; i < dsTpriRcvr1388.getRowCount(); i++) {
                            if (dsTpriRcvr1388.getValue(i, "TPRI_RCPTN_STAFF_SE_CD") == "99") {
                                if (ValueUtil.isNull(dsTpriRcvr1388.getValue(i, "TPRI_RCPTN_STAFF_ETC_CN"))) {
                                    util.Msg.alert(app, "청소년상담전화1388탭의 수신직원기타내용을 입력해주시기 바랍니다.");
                                    return;
                                }
                            }
                        }
                    }
                    var dsEcshgStaff1388 = app.lookup("dsEcshgStaff1388");
                    if (dsEcshgStaff1388.getRowCount() > 0) {
                        for (var i = 0; i < dsEcshgStaff1388.getRowCount(); i++) {
                            if (dsEcshgStaff1388.getValue(i, "TPRI_RCPTN_STAFF_SE_CD") == "99") {
                                if (ValueUtil.isNull(dsEcshgStaff1388.getValue(i, "ECSHG_STAFF_ETC_CN"))) {
                                    util.Msg.alert(app, "청소년상담전화1388탭의 전담요원기타내용을 입력해주시기 바랍니다.");
                                    return;
                                }
                            }
                        }
                    }
                    var dsOperHnf1388 = app.lookup("dsOperHnf1388");
                    if (dsOperHnf1388.getRowCount() > 0) {
                        for (var i = 0; i < dsOperHnf1388.getRowCount(); i++) {
                            if (dsOperHnf1388.getValue(i, "OPER_HNF_SCLAS_SE_CD") == "99") {
                                if (ValueUtil.isNull(dsOperHnf1388.getValue(i, "OUTSD_HNF_ETC_CN"))) {
                                    util.Msg.alert(app, "청소년상담전화1388탭의 외부인력-기타내용을 입력해주시기 바랍니다.");
                                    return;
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    //추가정보 validation 체크 끝
    
    atfino = dmOrgDetail.getValue("ATFINO");
    
    var dsAttcFileNo = app.lookup("dsAttcFileNo");
    var dmParam = app.lookup("dmParam");
    
    //cmnSingleFile_1_1.send(test1);
    cmnSingleFile_3_1.callAppMethod("send", test3);
}

function test1() {
    //var newAtfino = cmnSingleFile_1_1.getAppProperty("atfino");
    //setAtfino(newAtfino);
    //cmnSingleFile_1_2.callAppMethod("getFiles");
    //cmnSingleFile_2_1.callAppMethod("send", test2);
}

function setAtfino(newAtfino) {
    var dmOrgDetail = app.lookup("dmOrgDetail");
    
    if (atfino != newAtfino) {
        atfino = newAtfino;
        dmOrgDetail.setValue("ATFINO", atfino);
        
        //cmnSingleFile_1_1.setAppProperty("atfino", atfino);
        //cmnSingleFile_1_2.setAppProperty("atfino", atfino);
        //cmnSingleFile_2_1.setAppProperty("atfino", atfino);
        //cmnSingleFile_2_2.setAppProperty("atfino", atfino);
        cmnSingleFile_3_1.setAppProperty("atfino", atfino);
        cmnSingleFile_3_2.setAppProperty("atfino", atfino);
        cmnSingleFile_4_1.setAppProperty("atfino", atfino);
        cmnSingleFile_4_2.setAppProperty("atfino", atfino);
        cmnSingleFile_5_1.setAppProperty("atfino", atfino);
        cmnSingleFile_5_2.setAppProperty("atfino", atfino);
        cmnSingleFile_6_1.setAppProperty("atfino", atfino);
        cmnSingleFile_6_2.setAppProperty("atfino", atfino);
        cmnSingleFile_7_1.setAppProperty("atfino", atfino);
        cmnSingleFile_7_2.setAppProperty("atfino", atfino);
        cmnSingleFile_8_1.setAppProperty("atfino", atfino);
        cmnSingleFile_8_2.setAppProperty("atfino", atfino);
        cmnSingleFile_9_1.setAppProperty("atfino", atfino);
        cmnSingleFile_9_2.setAppProperty("atfino", atfino);
        cmnSingleFile_10_1.setAppProperty("atfino", atfino);
        cmnSingleFile_10_2.setAppProperty("atfino", atfino);
        cmnSingleFile_11_1.setAppProperty("atfino", atfino);
        cmnSingleFile_11_2.setAppProperty("atfino", atfino);
    }
}

function test2() {
    //var newAtfino = cmnSingleFile_2_1.getAppProperty("atfino");
    //setAtfino(newAtfino);
    //cmnSingleFile_2_2.callAppMethod("getFiles");
    //cmnSingleFile_3_1.callAppMethod("send", test3);
}

function test3() {
    var newAtfino = cmnSingleFile_3_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_3_2.callAppMethod("getFiles");
    cmnSingleFile_4_1.callAppMethod("send", test4);
}

function test4() {
    var newAtfino = cmnSingleFile_4_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_4_2.callAppMethod("getFiles");
    cmnSingleFile_5_1.callAppMethod("send", test5);
}

function test5() {
    var newAtfino = cmnSingleFile_5_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_5_2.callAppMethod("getFiles");
    cmnSingleFile_6_1.callAppMethod("send", test6);
}

function test6() {
    var newAtfino = cmnSingleFile_6_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_6_2.callAppMethod("getFiles");
    cmnSingleFile_7_1.callAppMethod("send", test7);
}

function test7() {
    var newAtfino = cmnSingleFile_7_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_7_2.callAppMethod("getFiles");
    cmnSingleFile_8_1.callAppMethod("send", test8);
}

function test8() {
    var newAtfino = cmnSingleFile_8_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_8_2.callAppMethod("getFiles");
    cmnSingleFile_9_1.callAppMethod("send", test9);
}

function test9() {
    var newAtfino = cmnSingleFile_9_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_9_2.callAppMethod("getFiles");
    cmnSingleFile_10_1.callAppMethod("send", test10);
}

function test10() {
    var newAtfino = cmnSingleFile_10_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_10_2.callAppMethod("getFiles");
    cmnSingleFile_11_1.callAppMethod("send", test11);
}

function test11() {
    var newAtfino = cmnSingleFile_11_1.getAppProperty("atfino");
    setAtfino(newAtfino);
    cmnSingleFile_11_2.callAppMethod("getFiles");
    
    if (confirm("상단의 정보들은 승인 후 반영 됩니다.")) {
        util.Submit.send(app, "subSaveOrganizationDetail", function(pbSuccess) {
            if (pbSuccess) {
                
                var initValue = app.getHostProperty("initValue");
                /*
                if (initValue["new"] == "1") {
                    util.Msg.alert(app, "저장되었습니다.");
                } else {
                    util.Msg.alert(app, "저장되었습니다.");
                }
                */
                util.Msg.alert(app, "저장되었습니다.");
                if(util.Dialog.isPopup(app)){
                    app.close();    
                } else {
                    /** @type cpr.controls.MDIFolder */
                    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
                    var appId = app.id;
                    if (appId.indexOf("$") > -1) {
                        appId = appId.substring(0, appId.lastIndexOf("$"));
                    }
                    var vcFindItem = mdiCn.findItemWithAppID(appId);
                    mdiCn.close(vcFindItem);
                }                 
                
                oInstNo = app.lookup("dmOrgCode").getValue("orgCode");
            }
        });
    }
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, ["btnSave"], null, ["btnDelete"], null);
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e) {
    //var tab1 = e.control;
    setTimeout(changeClText, 50);
    
    var cmb13 = app.lookup("cmb13");
    
    oTap1 = app.lookup("tab1").getSelectedTabItem().id;
    oUntSysSeCd = cmb13.value;
    
    var dmScrinControCmmnsCd = app.lookup("dmScrinControCmmnsCd");
    dmScrinControCmmnsCd.setValue("sUnitCode", cmb13.value);
    
    util.Submit.send(app, "subScrinControCmmnsCd", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, app.lookup("tab1").getSelectedTabItem().content.id); // 공통코드 redraw
        }
    });
    
    var initValue = app.getHostProperty("initValue");
    var dmOrgCode = app.lookup("dmOrgCode");
    dmOrgCode.setValue("orgCode", initValue.orgCode);
    dmOrgCode.setValue("UNIT_CODE", oUntSysSeCd);
    
    if (cmb13.value == "U04") { // 04:청소년쉼터          
        
        // 추가기본정보 조회
        callSubYngbgsSheltr();
        
        // 운영정보 조회
        callSubOperInfo();
        
        // 시설정보 조회
        callSubFcltyInfo();
        
        // 설치및위탁정보 조회
        callSubInstlCnsgnInfo();
        
        util.Control.setVisible(app, false, ["grp35", "grp36"]);
        util.Control.setVisible(app, true, ["grp34"]);
        
        util.Control.setVisible(app, false, ["grp39", "grp41", "grp43", "grp44", "grp45"]);
        util.Control.setVisible(app, true, ["grp37", "grp38", "grp40", "grp42"]);
        
        util.Control.setVisible(app, false, ["grp50", "grp56"]);
        util.Control.setVisible(app, true, ["grp46", "grp47", "grp48", "grp49", "grp51", "grp52", "grp54"]);
        
        util.Control.setVisible(app, false, ["grp14_2"]);
        util.Control.setVisible(app, true, ["grp14_1"]);
        
        util.Control.setVisible(app, false, ["grp33"]);
        
    } else if (cmb13.value == "U05") { // 05:청소년자립지원관    
        
        // 추가기본정보 조회
        callSubYngbgsSheltr();
        
        // 운영정보 조회
        callSubOperInfo();
        
        // 시설정보 조회
        callSubFcltyInfo();
        
        // 설치및위탁정보 조회
        callSubInstlCnsgnInfo();
        
        util.Control.setVisible(app, false, ["grp35", "grp36"]);
        util.Control.setVisible(app, true, ["grp34"]);
        
        util.Control.setVisible(app, false, ["grp41", "grp43", "grp44", "grp45"]);
        util.Control.setVisible(app, true, ["grp37", "grp38", "grp39", "grp40", "grp42"]);
        
        util.Control.setVisible(app, false, ["grp50", , "grp54", "grp56"]);
        util.Control.setVisible(app, true, ["grp46", "grp47", "grp48", "grp49", "grp51", "grp52"]);
        
        util.Control.setVisible(app, false, ["grp14_2"]);
        util.Control.setVisible(app, true, ["grp14_1"]);
        
        util.Control.setVisible(app, false, ["grp33"]);
        
    } else if (cmb13.value == "U06") { // 06:청소년회복지원시설
        
        // 추가기본정보 조회
        callSubYngbgsSheltr();
        
        // 운영정보 조회
        callSubOperInfo();
        
        // 시설정보 조회
        callSubFcltyInfo();
        
        // 설치및위탁정보 조회
        callSubInstlCnsgnInfo();
        
        util.Control.setVisible(app, false, ["grp35", "grp36"]);
        util.Control.setVisible(app, true, ["grp34"]);
        
        util.Control.setVisible(app, false, ["grp37", "grp39", "grp43", "grp44", "grp45"]);
        util.Control.setVisible(app, true, ["grp38", "grp40", "grp41", "grp42"]);
        
        util.Control.setVisible(app, false, ["grp50", , "grp54", "grp56"]);
        util.Control.setVisible(app, true, ["grp46", "grp47", "grp48", "grp49", "grp51", "grp52"]);
        
        util.Control.setVisible(app, false, ["grp14_2"]);
        util.Control.setVisible(app, true, ["grp14_1"]);
        
        util.Control.setVisible(app, false, ["grp33"]);
        
    } else if (cmb13.value == "U02") { // 02:청소년상담복지센터
        
        // 추가기본정보 조회
        callSubYngbgsSheltr();
        
        // 운영정보 조회
        callSubOperInfo();
        
        // 청소년상담전화1388 조회
        callSubYngbgs1388();
        
        // 시설정보 조회
        callSubFcltyInfo();
        
        // 설치및위탁정보 조회
        callSubInstlCnsgnInfo();
        
        util.Control.setVisible(app, false, ["grp36"]);
        //util.Control.setVisible(app, true , ["grp34","grp35"]);
        util.Control.setVisible(app, true, ["grp34"]);
        util.Control.setVisible(app, false, ["grp37", "grp38", "grp39", "grp40", "grp41", "grp43", "grp44", "grp45"]);
        util.Control.setVisible(app, true, ["grp42"]);
        
        util.Control.setVisible(app, false, ["grp48", "grp49", "grp54", "grp56"]);
        util.Control.setVisible(app, true, ["grp46", "grp47", "grp50", "grp51", "grp52"]);
        
        util.Control.setVisible(app, true, ["grp14_1", "grp14_2"]);
        
        util.Control.setVisible(app, true, ["grp33"]);
        
    } else if (cmb13.value == "U03") { // 03:학교밖청소년지원센터
        
        // 추가기본정보 조회
        callSubYngbgsSheltr();
        
        // 운영정보 조회
        callSubOperInfo();
        
        // 시설정보 조회
        callSubFcltyInfo();
        
        // 설치및위탁정보 조회
        callSubInstlCnsgnInfo();
        
        util.Control.setVisible(app, false, ["grp35"]);
        util.Control.setVisible(app, true, ["grp34", "grp36"]);
        
        util.Control.setVisible(app, false, ["grp37", "grp38", "grp39", "grp40", "grp43", "grp44", "grp45"]);
        util.Control.setVisible(app, true, ["grp41", "grp42"]);
        
        util.Control.setVisible(app, false, ["grp48", "grp49", "grp51", "grp54"]);
        util.Control.setVisible(app, true, ["grp46", "grp47", "grp50", "grp52", "grp56"]);
        
        util.Control.setVisible(app, true, ["grp14_1", "grp14_2"]);
        
        util.Control.setVisible(app, false, ["grp33"]);
    }
    
    if (cmb13.value == "U04" || cmb13.value == "U05" || cmb13.value == "U06") { // 쉼터, 자립, 회복
        app.lookup("grd3").columnVisible(5, true);
    } else {
        app.lookup("grd3").columnVisible(5, false);
    }
    
    if (app.lookup("dmFcltyInfo").getValue("OSCHL_YNGBGS_PRVUSE_SPCE_INSTL_YN") == "Y") {
        app.lookup("comBtnGrid4").enabled = true;
        app.lookup("grd1").enabled = true;
    }
    
    util.Control.redraw(app, "grp1");
    util.Control.redraw(app, "grp17");
    util.Control.redraw(app, "grp18");
    util.Control.redraw(app, "grp29");
    util.Control.redraw(app, "grp30");
    util.Control.redraw(app, "grp31");
    util.Control.redraw(app, "grp32");
    util.Control.redraw(app, "grp33");
    util.Control.redraw(app, "grp63");
}

function changeClText() {
    
    //var cmnSingleFileUpload1 = app.lookup("cmnsinglefileupload1");
    //var cmnSingleFileUpload2 = app.lookup("cmnsinglefileupload2");
    //var cmnSingleFileUpload3 = app.lookup("cmnsinglefileupload3");
    //var cmnSingleFileUpload4 = app.lookup("cmnsinglefileupload4");
    //var cmnSingleFileUpload5 = app.lookup("cmnsinglefileupload5");
    //var cmnSingleFileUpload6 = app.lookup("cmnsinglefileupload6");
    //var cmnSingleFileUpload7 = app.lookup("cmnsinglefileupload7");
    //var cmnSingleFileUpload8 = app.lookup("cmnsinglefileupload8");
    //var cmnSingleFileUpload9 = app.lookup("cmnsinglefileupload9");
    //var cmnSingleFileUpload10 = app.lookup("cmnsinglefileupload10");
    //var cmnSingleFileUpload11 = app.lookup("cmnsinglefileupload11");    
    
    //cmnSingleFileUpload1.changeClText();
    //cmnSingleFileUpload2.changeClText();
    //cmnSingleFileUpload3.changeClText();
    //cmnSingleFileUpload4.changeClText();
    //cmnSingleFileUpload5.changeClText();
    //cmnSingleFileUpload6.changeClText();
    //cmnSingleFileUpload7.changeClText();
    //cmnSingleFileUpload8.changeClText();
    //cmnSingleFileUpload9.changeClText();
    //cmnSingleFileUpload10.changeClText();
    //cmnSingleFileUpload11.changeClText();
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb2Keyup(e) {
    var ipb2 = e.control;
    if (ipb2.displayText != null && ipb2.displayText.trim() != "") {
        ipb2.value = util.Validator.phoneFormatter(ipb2.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb3Keyup(e) {
    var ipb3 = e.control;
    if (ipb3.displayText != null && ipb3.displayText.trim() != "") {
        ipb3.value = util.Validator.phoneFormatter(ipb3.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb8Keyup(e) {
    var ipb8 = e.control;
    if (ipb8.displayText != null && ipb8.displayText.trim() != "") {
        ipb8.value = util.Validator.phoneFormatter(ipb8.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb13Keyup(e) {
    var ipb13 = e.control;
    if (ipb13.displayText != null && ipb13.displayText.trim() != "") {
        ipb13.value = util.Validator.phoneFormatter(ipb13.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb14Keyup(e) {
    var ipb14 = e.control;
    if (ipb14.displayText != null && ipb14.displayText.trim() != "") {
        ipb14.value = util.Validator.phoneFormatter(ipb14.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb2Keydown(e) {
    var ipb2 = e.control;
    if (e.keyCode == 8 || e.keyCode == 46 || (e.keyCode >= 48 && e.keyCode <= 57)) {
        return true;
    } else {
        return false;
    }
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb3Keydown(e) {
    var ipb3 = e.control;
    if (e.keyCode == 8 || e.keyCode == 46 || (e.keyCode >= 48 && e.keyCode <= 57)) {
        return true;
    } else {
        return false;
    }
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb8Keydown(e) {
    var ipb8 = e.control;
    if (e.keyCode == 8 || e.keyCode == 46 || (e.keyCode >= 48 && e.keyCode <= 57)) {
        return true;
    } else {
        return false;
    }
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb13Keydown(e) {
    var ipb13 = e.control;
    if (e.keyCode == 8 || e.keyCode == 46 || (e.keyCode >= 48 && e.keyCode <= 57)) {
        return true;
    } else {
        return false;
    }
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb14Keydown(e) {
    var ipb14 = e.control;
    if (e.keyCode == 8 || e.keyCode == 46 || (e.keyCode >= 48 && e.keyCode <= 57)) {
        return true;
    } else {
        return false;
    }
}

/*
 * "기관명 검색" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationName", "기관명 선택", 435, 560, function(e) {
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            var arrStr = returnValue.split("|");
            
            var instNo = arrStr[0];
            var instNm = arrStr[1];
            
            var dmOrgCode = app.lookup("dmOrgCode");
            var orgCode = dmOrgCode.getValue("orgCode");
            
            if (orgCode == instNo) {
                
                util.Msg.alert(app, "같은 기관이 상위 기관이 될 수 없습니다.", null, function() {
                    
                    var dmOrgDetail = app.lookup("dmOrgDetail");
                    dmOrgDetail.setValue("UP_INST_NO", "");
                    
                    var ipb10 = app.lookup("ipb10");
                    ipb10.value = "";
                });
                
            } else {
                var dmOrgDetail = app.lookup("dmOrgDetail");
                dmOrgDetail.setValue("UP_INST_NO", instNo);
                dmOrgDetail.setValue("UP_APRV_INST_NO", instNo);
                
                var ipb10 = app.lookup("ipb10");
                ipb10.value = instNm;
                
                var ipb2 = app.lookup("ipb2");
                ipb2.value = instNm;
            }
        }
        
    }, {
        "orgCode": ""
    });
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    var btnDelete = e.control;
    
    if (confirm("삭제하시겠습니까?")) {
        
        util.Submit.send(app, "subDeleteOrganization", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "삭제되었습니다.", null, function() {
                    app.close();
                });
            }
        });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 단위시스템 콤보박스 변경 시
 */
function onCmb13SelectionChange(e) {
    var cmb13 = e.control;
    oUntSysSeCd = cmb13.value;
    oInstType = app.lookup("cmb3").value;
    
    if (oInstType == null || oInstType == "") {
        util.Msg.alert(app, "기관 유형을 선택해주세요.");
        return;
    }
    
    var a = app.lookup('tab1').getTabItems();
    for (var i = 1; i < a.length; i++) {
        a[i].visible = false;
    }
    //if (cmb13.value == "U04" || cmb13.value == "U05" || cmb13.value == "U06") {
    //util.Tab.setVisibleTabItem(app, "tab1", 2, true); // 2:행정정보시스템
    //} 
    
    if (cmb13.value == "U09") {
        //util.Tab.setVisibleTabItem(app, "tab1", 3, true); // 3:이주배경청소년지원재단
    }
    
    if (oInstType == "5" || oInstType == "8") { // 5:시도수행기관 8:시군구수행기관
        if (cmb13.value == "U02" || cmb13.value == "U03" || cmb13.value == "U04" || cmb13.value == "U05" || cmb13.value == "U06") {
            util.Tab.setVisibleTabItem(app, "tab1", 4, true);
            util.Tab.setVisibleTabItem(app, "tab1", 5, true);
            util.Tab.setVisibleTabItem(app, "tab1", 6, true);
            util.Tab.setVisibleTabItem(app, "tab1", 7, true);
            util.Control.setEnable(app, true, "rdb28");
            app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "Y");
        } else {
            util.Control.setEnable(app, false, "rdb28");
            app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
        }
        if (cmb13.value == "U02") {
            util.Tab.setVisibleTabItem(app, "tab1", 8, true);
        }
    } else {
        util.Control.setEnable(app, false, "rdb28");
        app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
    }
    
    // 자원제공주체
    var rdb14 = app.lookup("rdb14");
    if (app.lookup("cmb3").value != "6") {
        if (cmb13.value == "U02" // 청소년상담복지센터
            ||
            cmb13.value == "U03" // 학교밖청소년지원센터 
            ||
            cmb13.value == "U04" // 청소년쉼터 
            ||
            cmb13.value == "U05" // 청소년자립지원관
            ||
            cmb13.value == "U06" // 청소년회복지원시설
            ||
            cmb13.value == "U07" // 국립청소년디딤센터
            ||
            cmb13.value == "U08" // 국립청소년인터넷드림마을
            ||
            cmb13.value == "U09" // 이주배경청소년지원재단
            ||
            cmb13.value == "U10" // 내일이룸학교
        ) {
            rdb14.value = "Y";
            rdb14.readOnly = false;
        } else {
            rdb14.readOnly = false;
        }
    }
    
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb26Keyup(e) {
    var ipb26 = e.control;
    if (ipb26.displayText != null && ipb26.displayText.trim() != "") {
        ipb26.value = util.Validator.phoneFormatter(ipb26.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb25Keyup(e) {
    var ipb25 = e.control;
    if (ipb25.displayText != null && ipb25.displayText.trim() != "") {
        ipb25.value = util.Validator.phoneFormatter(ipb25.displayText, 1);
    }
}

/*
 * "직인관리" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
    var voDmOrgDetail = app.lookup("dmOrgDetail");
    
    var voInitValue = {
        INST_NO: voDmOrgDetail.getValue("INST_NO"),
        OFFCS_SGNNG_NO: voDmOrgDetail.getValue("OFFCS_SGNNG_NO"),
        OFFCS_SGNNG_SE_CD: '01'
    }
    
    if (voDmOrgDetail.getValue("APRV_STTS_SE_CD") == "1") { // 승인요청중
        util.Msg.alert(app, "승인 요청 중 직인정보를 수정 하실 수 없습니다.");
        return;
    } else {
        
        util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OffcsSgnngManageWeb", "직인서명관리", 860, 670, function(e) {
            onBodyLoad();
        }, voInitValue);
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 설치 및 운영방법 선택시 이벤트
 */
function onCmb15SelectionChange2(e) {
    var cmb15 = e.control;
    
    if (cmb15.value == "01") {
        util.Control.setVisible(app, true, ["grp43"]);
        
        util.Control.setVisible(app, false, ["grp44"]);
        util.Control.setVisible(app, false, ["grp45"]);
    } else if (cmb15.value == "02") {
        util.Control.setVisible(app, true, ["grp44"]);
        
        util.Control.setVisible(app, false, ["grp43"]);
        util.Control.setVisible(app, false, ["grp45"]);
        
    } else if (cmb15.value == "03") {
        util.Control.setVisible(app, true, ["grp45"]);
        
        util.Control.setVisible(app, false, ["grp43"]);
        util.Control.setVisible(app, false, ["grp44"]);
    }
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e) {
    var sipb1 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var searchinputAddr = app.lookup("sipb1");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail3");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno3");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
        }
    });
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e) {
    var sipb1 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var searchinputAddr = app.lookup("sipb1");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail3");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno3");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 기관유형
 */
function onCmb3SelectionChange(e) {
    var cmb3 = e.control;
    
    oInstType = cmb3.value; // 기관유형코드
    
    oUntSysSeCd = app.lookup("cmb13").value;
    
    if (oUntSysSeCd == null || oUntSysSeCd == "") {
        util.Msg.alert(app, "단위시스템을 선택해주세요.");
        return;
    }
    
    var a = app.lookup('tab1').getTabItems();
    for (var i = 1; i < a.length; i++) {
        a[i].visible = false;
    }
    //if (oUntSysSeCd == "U04" || oUntSysSeCd == "U05" || oUntSysSeCd == "U06") {
    //util.Tab.setVisibleTabItem(app, "tab1", 2, true); // 2:행정정보시스템
    //}
    
    if (oUntSysSeCd == "U09") {
        //util.Tab.setVisibleTabItem(app, "tab1", 3, true); // 3:이주배경청소년지원재단
    }
    if (oInstType == "5" || oInstType == "8") { // 5:시도수행기관 8:시군구수행기관
        if (oUntSysSeCd == "U02" || oUntSysSeCd == "U03" || oUntSysSeCd == "U04" || oUntSysSeCd == "U05" || oUntSysSeCd == "U06") {
            util.Control.setEnable(app, true, "rdb28");
            if(app.lookup("dmOrgDetail").getValue("CNTER_PRECON_WRT_YN") == "Y"){
                util.Tab.setVisibleTabItem(app, "tab1", 4, true);
                util.Tab.setVisibleTabItem(app, "tab1", 5, true);
                util.Tab.setVisibleTabItem(app, "tab1", 6, true);
                util.Tab.setVisibleTabItem(app, "tab1", 7, true);
                //app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "Y");
            }
        } else {
            util.Control.setEnable(app, false, "rdb28");
            app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
        }
        if (oUntSysSeCd == "U02") {
            util.Tab.setVisibleTabItem(app, "tab1", 8, true);
        }
    } else {
        util.Control.setEnable(app, false, "rdb28");
        app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
    }
    
    var rdb14 = app.lookup("rdb14"); // 자원제공주체 여부
    if (cmb3.value == "6") {
        rdb14.value = "Y";
        rdb14.readOnly = true;
    } else {
        rdb14.readOnly = false;
    }
    util.Control.redraw(app, "rdb28"); // 화면 redraw
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb2Keyup2(e) {
    var ipb2 = e.control;
    
    if (ipb2.displayText != null && ipb2.displayText.trim() != "") {
        ipb2.value = util.Validator.phoneFormatter(ipb2.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb8Keyup2(e) {
    var ipb8 = e.control;
    
    if (ipb8.displayText != null && ipb8.displayText.trim() != "") {
        ipb8.value = util.Validator.phoneFormatter(ipb8.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb13Keyup2(e) {
    var ipb13 = e.control;
    
    if (ipb13.displayText != null && ipb13.displayText.trim() != "") {
        ipb13.value = util.Validator.phoneFormatter(ipb13.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb14Keyup2(e) {
    var ipb14 = e.control;
    
    if (ipb14.displayText != null && ipb14.displayText.trim() != "") {
        ipb14.value = util.Validator.phoneFormatter(ipb14.displayText, 1);
    }
}

/*
 * 인풋 박스에서 clear 이벤트 발생 시 호출.
 * 인풋박스에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onIpb10Clear(e) {
    var ipb10 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("UP_INST_NO", "");
    dmOrgDetail.setValue("UP_INST_NM", "");
}

/*
 * "담당자 검색" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 단일 검색 팝업", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            app.lookup("ipb5").value = returnValue.getValue("FLNM"); // 담당자명
            app.lookup("cmntelno4").value = returnValue.getValue("WRD_TELNO"); // 담당자 전화번호
            app.lookup("cmntelno3").value = returnValue.getValue("MBL_TELNO"); // 담당자 휴대전화번호
            app.lookup("cmnemailaddr1").value = returnValue.getValue("EML_ADDR"); // 담당자 이메일 주소
            
            setTimeout(function() {
                var dmOrgDetail = app.lookup("dmOrgDetail");
                dmOrgDetail.setValue("PIC_ENFSN_NO", returnValue.getValue("MEMBER_NO")); // 담당자 종사자 번호
            }, 300);
        }
    }, {
        "orgCode": ""
    });
    
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb5ValueChange(e) {
    var ipb5 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("PIC_ENFSN_NO", ""); // 담당자 종사자 번호
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb13ValueChange(e) {
    var ipb13 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("PIC_ENFSN_NO", ""); // 담당자 종사자 번호
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb14ValueChange(e) {
    var ipb14 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("PIC_ENFSN_NO", ""); // 담당자 종사자 번호
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb3ValueChange(e) {
    var ipb3 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("PIC_ENFSN_NO", ""); // 담당자 종사자 번호
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb28SelectionChange(e) {
    
    var rdb28 = app.lookup("rdb28");
    var val = app.lookup("cmb13").value;
    var oInstType = app.lookup("cmb3").value;
    var a = app.lookup("tab1").getTabItems();
    for (var i = 1; i < a.length; i++) {
        a[i].visible = false;
    }
    if (rdb28.value == "N") {
        util.Tab.setVisibleTabItem(app, "tab1", 4, false);
        util.Tab.setVisibleTabItem(app, "tab1", 5, false);
        util.Tab.setVisibleTabItem(app, "tab1", 6, false);
        util.Tab.setVisibleTabItem(app, "tab1", 7, false);
        util.Tab.setVisibleTabItem(app, "tab1", 8, false);
    } else {
        if (val == "U02" || val == "U03" || val == "U04" || val == "U05" || val == "U06") {
            util.Tab.setVisibleTabItem(app, "tab1", 4, true);
            util.Tab.setVisibleTabItem(app, "tab1", 5, true);
            util.Tab.setVisibleTabItem(app, "tab1", 6, true);
            util.Tab.setVisibleTabItem(app, "tab1", 7, true);
        }
        if (val == "U02") {
            util.Tab.setVisibleTabItem(app, "tab1", 8, true);
        }
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb16SelectionChange(e) {
    var cmb16 = e.control;
    if (cmb16.value == "01") { // 지자체 직영
        app.lookup("ipb29").enabled = false;
        app.lookup("dti9").enabled = false;
        app.lookup("dti10").enabled = false;
        
        app.lookup("ipb29").value = "";
        app.lookup("dti9").value = "";
        app.lookup("dti10").value = "";
    } else if (cmb16.value == "04") { // 민간위탁
        app.lookup("cmb17").visible = true;
        app.lookup("ipb29").enabled = true;
        app.lookup("dti9").enabled = true;
        app.lookup("dti10").enabled = true;
    } else {
        app.lookup("cmb17").value = "";
        app.lookup("cmb17").visible = false;
        app.lookup("ipb29").enabled = true;
        app.lookup("dti9").enabled = true;
        app.lookup("dti10").enabled = true;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb20SelectionChange(e) {
    var cmb20 = e.control;
    app.lookup("ipb33").enabled = false;
    app.lookup("ipb34").enabled = false;
    app.lookup("ipb35").enabled = false;
    
    app.lookup("ipb33").value = "";
    app.lookup("ipb34").value = "";
    app.lookup("ipb35").value = "";
    if (cmb20.value == "02") {
        app.lookup("cmb21").visible = true;
    } else {
        app.lookup("cmb21").value = "";
        app.lookup("cmb21").visible = false;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb22SelectionChange(e) {
    var cmb22 = e.control;
    if (cmb22.value == "99") {
        app.lookup("ipb37").visible = true;
    } else {
        app.lookup("ipb37").value = "";
        app.lookup("ipb37").visible = false;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb23SelectionChange(e) {
    var cmb23 = e.control;
    if (cmb23.value == "99") {
        app.lookup("ipb39").visible = true;
    } else {
        app.lookup("ipb39").value = "";
        app.lookup("ipb39").visible = false;
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb5SelectionChange(e) {
    var rdb5 = e.control;
    if (rdb5.value == "Y") {
        app.lookup("comBtnGrid4").enabled = true;
        app.lookup("grd1").enabled = true;
    } else {
        app.lookup("comBtnGrid4").enabled = false;
        app.lookup("grd1").enabled = false;
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb62Keyup(e) {
    var ipb62 = e.control;
    if (ipb62.displayText != null && ipb62.displayText.trim() != "") {
        ipb62.value = util.Validator.phoneFormatter(ipb62.displayText, 1);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb21SelectionChange(e) {
    var cmb21 = e.control;
    if (cmb21.value == "0202") { // 유상
        app.lookup("ipb33").enabled = true;
        app.lookup("ipb34").enabled = true;
        app.lookup("ipb35").enabled = true;
    } else {
        app.lookup("ipb33").enabled = false;
        app.lookup("ipb34").enabled = false;
        app.lookup("ipb35").enabled = false;
        
        app.lookup("ipb33").value = "";
        app.lookup("ipb34").value = "";
        app.lookup("ipb35").value = "";
    }
}

// 추가정보
function callSubYngbgsSheltr() {
    util.Submit.send(app, "subYngbgsSheltr", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grp29"); // 화면 redraw
        }
    });
}

// 운영정보 조회
function callSubOperInfo() {
    util.Submit.send(app, "subOperInfo", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grp32"); // 화면 redraw                
        }
    });
}

// 시설정보 조회
function callSubFcltyInfo() {
    util.Submit.send(app, "subFcltyInfo", function(pbSuccess) {
        if (pbSuccess) {
            var dsYngbgsFclty = app.lookup("dsYngbgsFclty");
            var collabMvnYn = false;
            var dsSamensInofabYngbgsFcltySeCd = app.lookup("dsSamensInofabYngbgsFcltySeCd");
            if (dsYngbgsFclty.getRowCount() != dsSamensInofabYngbgsFcltySeCd.getRowCount()) {
                dsYngbgsFclty.clearData();
                for (var i = 0; i < dsSamensInofabYngbgsFcltySeCd.getRowCount(); i++) {
                    dsYngbgsFclty.addRow();
                    dsYngbgsFclty.setValue(i, "SAMENS_INOFAB_YNGBGS_FCLTY_SE_CD", dsSamensInofabYngbgsFcltySeCd.getValue(i, "CMMNS_CD_VALUE"));
                }
            } else {
                for (var i = 0; i < dsYngbgsFclty.getRowCount(); i++) {
                    if (!ValueUtil.isNull(dsYngbgsFclty.getValue(i, "YNGBGS_FCLTY_BLDG_NM"))) {
                        dsYngbgsFclty.setValue(i, "CHK", true);
                        collabMvnYn = true;
                    }
                }
            }
            
            var dmFcltyInfo = app.lookup("dmFcltyInfo");
            var sngaBldgYn = dmFcltyInfo.getValue("SNGA_BLDG_YN"); // 단독건물여부
            var fcltyEtcCn = dmFcltyInfo.getValue("FCLTY_ETC_CN"); // 시설기타내용
            
            if (sngaBldgYn == "Y") {
                app.lookup("cbx3").checked = true;
            }
            if (fcltyEtcCn == "Y") {
                app.lookup("cbx5").checked = true;
            }
            app.lookup("cbx2").checked = collabMvnYn;
            util.Control.redraw(app, "grp50"); // 화면 redraw
        }
    });
}

// 설치및위탁정보 조회
function callSubInstlCnsgnInfo() {
    util.Submit.send(app, "subInstlCnsgnInfo", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grp30"); // 화면 redraw
            
            if (app.lookup("dmInstlCnsgnInfo").getValue("INSTL_OPER_MTHD_SE_CD") == "01") {
                util.Control.setVisible(app, true, ["grp43"]);
                
                util.Control.setVisible(app, false, ["grp44"]);
                util.Control.setVisible(app, false, ["grp45"]);
            } else if (app.lookup("dmInstlCnsgnInfo").getValue("INSTL_OPER_MTHD_SE_CD") == "02") {
                util.Control.setVisible(app, true, ["grp44"]);
                
                util.Control.setVisible(app, false, ["grp43"]);
                util.Control.setVisible(app, false, ["grp45"]);
            } else if (app.lookup("dmInstlCnsgnInfo").getValue("INSTL_OPER_MTHD_SE_CD") == "03") {
                util.Control.setVisible(app, true, ["grp45"]);
                
                util.Control.setVisible(app, false, ["grp43"]);
                util.Control.setVisible(app, false, ["grp44"]);
            }
            if (app.lookup("dmInstlCnsgnInfo").getValue("OPER_MTHD_SE_CD") == "04") {
                app.lookup("cmb17").visible = true;
            }
        }
    });
}

// 청소년상담전화1388 조회
function callSubYngbgs1388() {
    util.Submit.send(app, "subYngbgs1388", function(pbSuccess) {
        if (pbSuccess) {
            var dsTpriRcvrWorkTmzonSeCd = app.lookup("dsTpriRcvrWorkTmzonSeCd");
            var dsEcshgStaff1388 = app.lookup("dsEcshgStaff1388");
            if (dsEcshgStaff1388.getRowCount() != dsTpriRcvrWorkTmzonSeCd.getRowCount()) {
                dsEcshgStaff1388.clearData();
                for (var i = 0; i < dsTpriRcvrWorkTmzonSeCd.getRowCount(); i++) {
                    dsEcshgStaff1388.addRow();
                    dsEcshgStaff1388.setValue(i, "TPRI_RCVR_WORK_TMZON_SE_CD", dsTpriRcvrWorkTmzonSeCd.getValue(i, "CMMNS_CD_VALUE"));
                }
            }
            util.Control.redraw(app, "grp33"); // 화면 redraw
        }
    });
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx3ValueChange(e) {
    //var cbx3 = e.control;
    var cbx3 = app.lookup("cbx3");
    if (cbx3.value) {
        app.lookup("cbx2").enabled = false;
        app.lookup("ipb6").enabled = true;
    } else {
        app.lookup("cbx2").enabled = true;
        app.lookup("ipb6").enabled = false;
        app.lookup("ipb6").value = "";
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx2ValueChange(e) {
    //var cbx2 = e.control;
    var cbx2 = app.lookup("cbx2");
    if (cbx2.value) {
        app.lookup("cbx3").enabled = false;
        app.lookup("grd13").enabled = true;
        app.lookup("cbx5").enabled = true;
    } else {
        app.lookup("cbx3").enabled = true;
        app.lookup("grd13").enabled = false;
        app.lookup("cbx5").enabled = false;
        setValue();
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx5ValueChange(e) {
    //var cbx5 = e.control;
    var cbx5 = app.lookup("cbx5");
    if (cbx5.value) {
        app.lookup("ipb9").enabled = true;
    } else {
        app.lookup("ipb9").enabled = false;
        app.lookup("ipb9").value = "";
    }
}

function setValue() {
    var dsYngbgsFclty = app.lookup("dsYngbgsFclty");
    for (var i = 0; i < dsYngbgsFclty.getRowCount(); i++) {
        dsYngbgsFclty.setValue(i, "CHK", false);
        dsYngbgsFclty.setValue(i, "ETC_YNGBGS_FCLTY_CN", "");
        dsYngbgsFclty.setValue(i, "YNGBGS_FCLTY_BLDG_NM", "");
    }
    app.lookup("cbx5").checked = false;
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe1ValueChange(e) {
    app.lookup("dmYngbgs1388").setValue("ECSHG_STAFF_WORK_SUM_NOPE", app.lookup("dsEcshgStaff1388").getSum("ECSHG_STAFF_NOPE"));
    util.Control.redraw(app, "ipb66");
}

/*
 * 사용자 정의 컨트롤에서 addr-change 이벤트 발생 시 호출.
 * 주소 변경 후 이벤트 (e.userData["zipNoValue"], e.userData["roadAddrValue"], e.userData["dtlAddrValue"], e.userData["AddrRowData"])
 */
function onCmnaddrsearch1AddrChange(e) {
    var cmnaddrsearch1 = e.control;
    
    var rowData = e.userData["AddrRowData"];
    var tmp3 = rowData.getValue("SI_NM");
    var tmp4 = rowData.getValue("SGG_NM");
    
    var admCode = rowData.getValue("ADM_CODE");
    var admCodeSi = admCode.substring(0, 2) + "00000000";
    var admCodeSgg = admCode.substring(0, 5) + "00000";
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("CTPV_LINK_PBADMS_RGN_CD", admCodeSi);
    dmOrgDetail.setValue("SGG_LINK_PBADMS_RGN_CD", admCodeSgg);
    dmOrgDetail.setValue("EMD_LINK_PBADMS_RGN_CD", admCode);
    
    var rgnSe = (tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim();
    var cmb6 = app.lookup("cmb6");
    cmb6.selectItemByLabel(rgnSe);
    var cmb7 = app.lookup("cmb7");
    cmb7.selectItemByLabel(tmp3);
    var cmb8 = app.lookup("cmb8");
    cmb8.selectItemByLabel(rgnSe);
}

/*
 * 사용자 정의 컨트롤에서 addr-clear 이벤트 발생 시 호출.
 * clear 이벤트
 */
function onCmnaddrsearch1AddrClear(e) {
    var cmnaddrsearch1 = e.control;
    
    app.lookup("cmb6").clearSelection();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb7SelectionChange(e) {
    var cmb7 = e.control;
    var cmb8 = app.lookup("cmb8");
    
    if (!cmb8.getItemByValue(cmb8.value))
        cmb8.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb8SelectionChange(e) {
    var cmb8 = e.control;
    var cmb7 = app.lookup("cmb7");
    
    if (cmb8.value != 0)
        cmb7.selectItemByLabel(cmb8.getSelectionFirst().row.getValue("CTPV_NM"), false);
}

/*
 * "기관명 검색" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationName", "기관명 선택", 435, 560, function(e) {
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            var arrStr = returnValue.split("|");
            
            var instNo = arrStr[0];
            var instNm = arrStr[1];
            
            var dmOrgCode = app.lookup("dmOrgCode");
            var orgCode = dmOrgCode.getValue("orgCode");
            
            if (orgCode == instNo) {
                
                util.Msg.alert(app, "같은 기관이 상위 승인기관이 될 수 없습니다.", null, function() {
                    
                    var dmOrgDetail = app.lookup("dmOrgDetail");
                    dmOrgDetail.setValue("UP_APRV_INST_NO", "");
                    
                    var ipb2 = app.lookup("ipb2");
                    ipb2.value = "";
                });
                
            } else {
                var dmOrgDetail = app.lookup("dmOrgDetail");
                dmOrgDetail.setValue("UP_APRV_INST_NO", instNo);
                
                var ipb2 = app.lookup("ipb2");
                ipb2.value = instNm;
            }
        }
        
    }, {
        "orgCode": ""
    });
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    var grdList = e.control;
    
    var iCellIdx = e.cellIndex;
    
    if (iCellIdx == 10){
        var rowIndex      = app.lookup("grdList").getSelectedRowIndex();
        var voDataSet     = app.lookup("dsOrgDetailHistory");
        
        var sInstNo     = voDataSet.getRowData(rowIndex).INST_NO;
        var sMdfcnDt = voDataSet.getRowData(rowIndex).MDFCN_DT;
        var sFrstRegDt    = voDataSet.getRowData(rowIndex).FRST_REG_DT;
        
        var detailUrl         = "app/itgcms/sysmgmt/02_institute/OrganizationDetailManageHistory";
        var detailTtile       = "기관 관리 이력"
        var type              = "READ";  // 화면속성 설정 
        var voInitValue      = {"INST_NO" : sInstNo,
                                "MDFCN_DT" : sMdfcnDt
                               };
                                       
        util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e){
            
        }, voInitValue);
    }
}
