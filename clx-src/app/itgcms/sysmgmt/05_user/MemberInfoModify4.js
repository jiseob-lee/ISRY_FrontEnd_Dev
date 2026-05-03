/************************************************
 * memJoin.js
 * Created at 2021. 10. 27. 오전 9:18:31.
 *
 * @author 210616
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var fullFourteen = false;  // 만 14세 이상 여부
var atfino = "";
var test1 = false;
var test2 = false;
var enfsnNo = ""; // 종사자 번호
var msCrudType = "READ"; // step에 따른 탭 상태
var enfsnNoFromList = "";
var userIdFromList = "";
var etcCtrlIdx = [ ["grp48", "cmb19", "ipb3"], ["grp52", "cmb48", "ipb4"], ["grp57", "cmb6", "ipb47"] ]; /* [소속부서], [직위]*/

var pType = ""; // 추가정보 텝 처리를 위한 상태 값
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 쿠키를 설정합니다.
 * 
 * @param {String} psName
 * @param {Strubg} psValue
 * @param {Number} pnExpireDate
 */
function setCookie(psName, psValue, pnExpireDate) {
    var voToday = new Date();
    voToday.setDate(voToday.getDate() + parseInt(pnExpireDate));
    document.cookie = psName + "=" + escape(psValue) + ";path=/;expires=" + voToday.toGMTString() + ";";
}


/**
 * 쿠키를 가져옵니다.
 * @param {String} psName
 */
function getCookie(psName) {
    var vsCookie = document.cookie + ";";

    var vaItems = vsCookie.split(";");
    var vnItemLen = vaItems.length;
    var item = null;
    var voItemInfo = null;
    for (var i = 0; i < vnItemLen; i++) {
        item = vaItems[i];
        voItemInfo = item.split("=");
        if (psName == voItemInfo[0].trim()) {
            return unescape(voItemInfo[1]);
        }
    }
    return "";
}

function deleteCookie(name) {
    var expireDate = new Date();
    expireDate.setDate(expireDate.getDate() - 1);
    document.cookie = name + "= " + "; expires=" + expireDate.toGMTString() + "; path=/";
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    pType = psType;
//    console.log("fn_setDtlCrud.msCrudType=[" + msCrudType + "]");
    if (psType == "READ") {
        
        msCrudType = "READ";
        
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            /* 종사자*/
            util.Control.setEnable(app, false, "grp24");    /* 소속기관*/
            util.Control.setEnable(app, false, "cmb19");    /* 부서*/
            util.Control.setEnable(app, false, "cmb48");    /* 직위*/
            
            util.Control.setEnable(app, false, "cmb3");    /* 직위*/
            util.Control.setReadOnly(app, true, "cmb1");    /* 담당업무*/
//            app.lookup("cmb3").style.addClass("non-readonly");
            
            /* 기관*/  
            util.Control.setEnable(app, false, "grp46");    /* 소속기관*/
            app.lookup("cmb2").selectItem(0);
            app.lookup("cmb4").selectItem(0);
            
            util.Control.setEnable(app, false, "cmb47");    /* 부서*/
            app.lookup("grp63").getLayout().setColumnVisible(0, true);
            app.lookup("grp63").getLayout().setColumnVisible(1, false);
            
            util.Control.setEnable(app, false, "cmb6");     /* 직위*/
            app.lookup("grp57").getLayout().setColumnVisible(0, true);
            app.lookup("grp57").getLayout().setColumnVisible(1, false);
            
            util.Control.setEnable(app, false, "grp75");    /* 담당업무*/
            app.lookup("cmb49").readOnly = true;
            app.lookup("cmb50").readOnly = true;
            app.lookup("cmb50").style.addClass("non-readonly");
            
            util.Control.setVisible(app, false, ["btn22"]); // 삭제
            
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            /* 기본정보영역*/
            /* 종사자*/
            var grpWorkerId = app.lookup("grp35");
            var grpWorkerOgdpInst = app.lookup("grp24");
            /* 기관*/
            var grpInstId   = app.lookup("grp45");
            var grpOgdpInst = app.lookup("grp46");
            var grpInstList = app.lookup("grp44");
            
            // 종사자
            grpWorkerId.readOnly = true;
            grpWorkerId.getLayout().setColumnVisible(1, false);
            grpWorkerId.getLayout().setColumnVisible(2, false);
            grpWorkerOgdpInst.readOnly = true;
            grpWorkerOgdpInst.getLayout().setColumnVisible(0, false);
            grpWorkerOgdpInst.getLayout().setColumnVisible(1, false);
            
            // 기관
            grpInstId.readOnly = true;
            grpInstId.getLayout().setColumnVisible(1, false);
            grpInstId.getLayout().setColumnVisible(2, false);
            grpOgdpInst.readOnly = true;
            grpOgdpInst.getLayout().setColumnVisible(0, false);
            grpOgdpInst.getLayout().setColumnVisible(1, false);
//            grpInstList.getLayout().setRowVisible(0, false); /* 보여주고 readOnly*/
            app.lookup("rdb1").readOnly = true;
            
            app.lookup("grp75").enabled = false;
            app.lookup("grp75").readOnly = true;
            app.lookup("cmb50").style.addClass("non-readonly");
            
            util.Control.setReadOnly(app, true, "cmb15");   /* 단위업무*/
            util.Control.setVisible(app, false, ["btn22"]); // 삭제
        }
        util.Control.setReadOnly(app, false, ["grpData"]);
    }
    util.Control.redraw(app, "grpData");
}






/** 콤보박스 기타(000) 기타row visible True 
 * @param {String} groupId  // rowVisible 그룹 아이디
 * @param {String} cmbId    // selectionChange 콤보박스 아이디
 * @param {String} ipuId    // 기타입력할 인풋박스 아이디
 */
function formRowVisible_fn(groupId, cmbId, ipuId) {
    
    /* 2022-11-24 YOO.CHI.HOON 대상자등록화면 검토 및 질의 여가부 (추가)*/
    var vcGrdFomLot = app.lookup(groupId).getLayout();
    var vcCmbVal = app.lookup(cmbId).value;
    var vcIpuVal = app.lookup(ipuId).value;
    
    if(groupId == "grp48" || groupId == "grp63"){
        /*  기관의부서코드 기타000 기타내용 입력*/
        if ("000" == vcCmbVal) {
            vcGrdFomLot.setColumnVisible(1, true);
            util.Control.setVisible(app, true, ipuId);
//            util.Control.reset(app, ipuId);

            if(msCrudType == "CREATE") {
//                util.Control.setFocus(app, ipuId);
            }
            
            app.lookup(ipuId).userAttr("requried", "Y");
            
        } else {
            vcGrdFomLot.setColumnVisible(1, false);
            util.Control.setVisible(app, false, ipuId);
            util.Control.reset(app, ipuId);
            
            app.lookup(ipuId).userAttr("requried", "N");
        }
    
    }else if(groupId == "grp52" || groupId == "grp57"){
        /* 직위의기타코드 99 기타내용 입력시*/
        if ("99" == vcCmbVal) {
            vcGrdFomLot.setColumnVisible(1, true);
            util.Control.setVisible(app, true, ipuId);
//            util.Control.reset(app, ipuId);

            if(msCrudType == "CREATE") {
//                util.Control.setFocus(app, ipuId);
            }
            app.lookup(ipuId).userAttr("requried", "Y");            
            
        } else {
            vcGrdFomLot.setColumnVisible(1, false);
            util.Control.setVisible(app, false, ipuId);
            util.Control.reset(app, ipuId);
            
            app.lookup(ipuId).userAttr("requried", "N");            
        }
    }
    
    util.Control.redraw(app, groupId);    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var initValue = app.getHostProperty("initValue");
    if (initValue) {
        msCrudType = initValue["CRUD_TYPE"];
    }

    enfsnNoFromList = initValue == null ? "" : initValue["ENFSN_NO"]; /* 호출화면에서 받아옴*/
    
    /* 2023-02-23 내정보수정시 화면처리를 위하여 추가*/
    var paraCn = app.getAppProperty("PARA_CN"); /* 값없으면 undefined 들어옴*/
    if (paraCn != null && paraCn != '' && paraCn != undefined) {
        msCrudType = paraCn;
    }
    
    /* 화면처리*/
    fn_setDtlCrud(msCrudType);    
    
    var memberType = util.Auth.getUserInfo(app, "MEMBER_TYPE");
    var userId = ""; 
    if (initValue) {
        userId = initValue["USER_ID"];
    }
    if (userId == "") {
        userId = util.Auth.getUserInfo(app, "USER_ID");
    }
    var dmUserInfo = app.lookup("dmUserInfo");
    dmUserInfo.setValue("USER_ID", userId);
    
    if (initValue != null || memberType == "종사자") {
        app.lookup("tab1").visible = false;
        app.lookup("tab2").visible = false;
        app.lookup("tab3").visible = false;
        dmUserInfo.setValue("USER_TYPE", "WORKER");
//      if (initValue != null) {
//          app.lookup("btn22").visible = true;
//      }
        //workerLoad();
        
    } else if (memberType == "기관") {
        app.lookup("tab1").visible = false;
        app.lookup("tab2").visible = false;
        app.lookup("tab3").visible = true;
        dmUserInfo.setValue("USER_TYPE", "INSTITUTE");
        
    } else if (memberType == "청소년") {
        app.lookup("tab1").visible = false;
        app.lookup("tab2").visible = true;
        app.lookup("tab3").visible = false;
        dmUserInfo.setValue("USER_TYPE", "YOUTH");
        
    } else if (memberType == "보호자") {
        app.lookup("tab1").visible = false;
        app.lookup("tab2").visible = true;
        app.lookup("tab3").visible = false;
        dmUserInfo.setValue("USER_TYPE", "GUARDIAN");
    }
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            if (initValue != null || memberType == "종사자") {
                dmUserInfo.setValue("USER_TYPE", "WORKER");
                
            } else if (memberType == "기관") {
                dmUserInfo.setValue("USER_TYPE", "INSTITUTE");
                
            } else if (memberType == "청소년") {
                dmUserInfo.setValue("USER_TYPE", "YOUTH");
                
            } else if (memberType == "보호자") {
                dmUserInfo.setValue("USER_TYPE", "GUARDIAN");
            }
            
            app.lookup("cmnemailaddr3").dsDomain = app.lookup("dsEmailDomains");

            if (dmUserInfo.getValue("PERSONAL_INFO_RIGHTS") == "1") {
                
                //console.log("enfsnNoFromList", enfsnNoFromList);
                //console.log("initValue", initValue);
                
                // 종사자 등록일 경우
                if (enfsnNoFromList == "0" && initValue != null) {
                    //console.log("종사자 등록일 경우");
                    workerLoad();
                    
                } else {         
                    util.Submit.send(app, "subOnload3", function(pbSuccess) {
                        if (pbSuccess) {
                            
                            if (initValue != null || memberType == "종사자") {
                                workerLoad();
                                
                            } else if (memberType == "기관") {
                                instituteLoad();
                                
                            } else if (memberType == "청소년") {
                                youthGuardianLoad();
                                
                            } else if (memberType == "보호자") {
                                youthGuardianLoad();
                            }
                            
                            var newRowData = {
                                "CMMNS_CD_VALUE_NM": " 선택 ",
                                "CMMNS_CD_VALUE": "",
                            };
                            
                            app.lookup("dsJbpsSeCd").insertRowData(0, false, newRowData);
                            app.lookup("dsYngbgsCmpnSeCd").insertRowData(0, false, newRowData);
                            app.lookup("dsRtrmCsSeCd").insertRowData(0, false, newRowData);
                            app.lookup("dsMajorSeCd").insertRowData(0, false, newRowData);
                            app.lookup("dsLastAcbgSeCd").insertRowData(0, false, newRowData);
                            
                        }
                    });
                }
                
            } else {
                
                //console.log("tttt");
                util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberInfoModifyPassword", "비밀번호 재확인" , 550, 200, function(/*cpr.events.CUIEvent*/ e) {
                    
                    /**@type cpr.controls.Dialog*/
                    var dialog = e.control;
                    var returnValue = dialog.returnValue;
                    
                    if (!ValueUtil.isNull(returnValue)) {
                        if (returnValue == "1") {
                            
                            util.Submit.send(app, "subOnload3", function(pbSuccess) {
                                if (pbSuccess) {

                                    if (initValue != null || memberType == "종사자") {
                                        workerLoad();
                                        
                                    } else if (memberType == "기관") {
                                        instituteLoad();
                                        
                                    } else if (memberType == "청소년") {
                                        youthGuardianLoad();
                                        
                                    } else if (memberType == "보호자") {
                                        youthGuardianLoad();
                                    }
                                    
                                    var newRowData = {
                                        "CMMNS_CD_VALUE_NM": " 선택 ",
                                        "CMMNS_CD_VALUE": "",
                                    };
                                    
                                    app.lookup("dsJbpsSeCd").insertRowData(0, false, newRowData);
                                    app.lookup("dsYngbgsCmpnSeCd").insertRowData(0, false, newRowData);
                                    app.lookup("dsRtrmCsSeCd").insertRowData(0, false, newRowData);
                                    app.lookup("dsMajorSeCd").insertRowData(0, false, newRowData);
                                    app.lookup("dsLastAcbgSeCd").insertRowData(0, false, newRowData);
                                }
                            });
                            
                        } else {
                            // 마이페이지 화면을 닫는다
                            util.closeSelectMainMenu(app);
                        }
                    }
                           
                }, initValue, {
                    "headerVisible" : false
                }, "msg-pop");
                
            }
            
        }
    });
}

function instituteLoad() {
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    
    var unitCode = dmOrgDetail.getValue("UNT_TASKWK_SE_CD");
    
    //if (unitCode != null && (unitCode == "U04" || unitCode == "U05" || unitCode == "U06")) {
        //util.Tab.setVisibleTabItem(app, "tab3", 2, true); // 2:행정정보시스템
    //}
    
    //if (unitCode != null && unitCode == "U09") {
        //util.Tab.setVisibleTabItem(app, "tab3", 3, true); // 3:이주배경청소년지원재단
    //}
    
    var cmb3 = app.lookup("cmb71");  // 기관 유형 콤보
    var cmb7 = app.lookup("cmb74");  // 시도 콤보
    var cmb8 = app.lookup("cmb46");  // 시군구 콤보
    
    if (cmb3.value == "2") {  // 시도
        cmb7.value = dmOrgDetail.getValue("CTPV_CD");
        cmb8.value = "0";
        cmb7.readOnly = false;
        cmb8.readOnly = true;
        
    } else if (cmb3.value == "3") {  // 시군구
        cmb7.value = "0";
        cmb8.value = dmOrgDetail.getValue("SGG_CD");
        cmb7.readOnly = true;
        cmb8.readOnly = false;
    
    } else {
        cmb7.value = "0";
        cmb8.value = "0";
        cmb7.readOnly = true;
        cmb8.readOnly = true;
    }
    
    // 센터현황작성여부 enable 셋팅
    //if (cmb3.value == "5" || cmb3.value == "8") {
        //if (unitCode == "U02" || unitCode == "U03" || unitCode == "U04" || unitCode == "U05" || unitCode == "U06" || unitCode == "U11") {
            //util.Control.setEnable(app, true, "rdb28");
            //onRdb28SelectionChange();
        //}
    //}
    
    
    if (ValueUtil.isNull(app.lookup("dmOrgDetail").getValue("CNTER_PRECON_WRT_YN"))) {
        app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
    }
    
    app.lookup("ipb43").focus();
    
    util.Control.redraw(app, ["tab3"]);
}


function youthGuardianLoad() {
    
    var dmMemberInfo = app.lookup("dmMemberInfo");
    
    var dmFullFourteen = app.lookup("dmFullFourteen");
    var dmUserInfo = app.lookup("dmUserInfo");
    
    if (dmUserInfo.getValue("USER_TYPE") == "GUARDIAN") {
        app.lookup("grp59").visible = false;
        app.lookup("grp53").visible = true;
        
    } else {
        
        /*
        if ((!ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM")) || !ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) 
            && (!ValueUtil.isNull(dmMemberInfo.getValue("RGN_CD")) || !ValueUtil.isNull(dmMemberInfo.getValue("WRD_TELNO")) || !ValueUtil.isNull(dmMemberInfo.getValue("MBL_TELNO")))) {
    
            if (Number(dmFullFourteen.getValue("fullFourteen")) < Number(dmMemberInfo.getValue("BRTH_YMD"))) {
                app.lookup("grp59").visible = true;
                app.lookup("grp53").visible = false;
            } else {
                app.lookup("grp59").visible = false;
                app.lookup("grp53").visible = true;
            }
            
        } else if (!ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM")) || !ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) {
            app.lookup("grp59").visible = true;
            app.lookup("grp53").visible = false;
        
        } else {
            app.lookup("grp59").visible = false;
            app.lookup("grp53").visible = true;
        }
        */
        
        var dti6 = app.lookup("dti10");
        
        if (dti6.value < dmFullFourteen.getValue("fullFourteen")) {  // 만 14세 이상
            util.Control.setVisible(app, false, ["grp59"]);
            util.Control.setVisible(app, true, ["grp53"]);
            dmMemberInfo.setValue("STTY_AGT_NM", "");
            dmMemberInfo.setValue("STTY_AGT_CTTPC_TELNO", "");
            fullFourteen = true;
        } else {  // 만 14세 미만
            util.Control.setVisible(app, false, ["grp53"]);
            util.Control.setVisible(app, true, ["grp59"]);
            dmMemberInfo.setValue("RGN_CD", "");
            dmMemberInfo.setValue("WRD_TELNO", "");
            dmMemberInfo.setValue("MBL_TELNO", "");
            fullFourteen = false;
            
            if (!ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM")) 
                && !ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) {
                util.Submit.send(app, "subSetGuardianPhoneAuth", function(pbSuccess) {
                    if (pbSuccess) {
                        var dmResult = app.lookup("dmResult");
                        dmResult.setValue("RESULT", "1");
                    }
                });
            }
        }
    
    }
    
    if (dmMemberInfo.getValue("EML_ADDR") != null && dmMemberInfo.getValue("EML_ADDR") != "") {
        var tmpArr = dmMemberInfo.getValue("EML_ADDR").split("@");
        app.lookup("ipb34").value = tmpArr[0];
        app.lookup("ipb35").value = tmpArr[1];
    } else {
        //app.lookup("opt83").value = "";
    }
    
    if (dmMemberInfo.getValue("RGN_CD") != null && dmMemberInfo.getValue("RGN_CD") != "") {
        app.lookup("cmb37").value = dmMemberInfo.getValue("RGN_CD").substr(0, 2);
        //onCmb12SelectionChange();
    }
    
    util.Control.redraw(app, ["tab2"]);
}


function workerLoad() {

    var initValue = app.getHostProperty("initValue");

    enfsnNoFromList = initValue == null ? "" : initValue["ENFSN_NO"]; /* 호출화면에서 받아옴*/
    userIdFromList = initValue == null ? "" : initValue["USER_ID"];   /* 호출화면에서 받아옴*/
    
    var btn6 = app.lookup("btn6");
    var btn5 = app.lookup("btn5");
    var btn24 = app.lookup("btn24");
    
    btn6.value = "수정";
    btn5.value = "비밀번호 변경";
    btn24.value = "비밀번호 변경";
    
    var btn17 = app.lookup("btn17"); /* 회원탈퇴*/
    btn17.visible = true;
    
    var btn25 = app.lookup("btn25");    // 권한취소
    btn25.visible = false;
    
    var btn2 = app.lookup("btn2");  // 중복 확인
    btn2.visible = false;
    
    var ipb25 = app.lookup("ipb25"); /* 사용자아이디*/
    ipb25.readOnly = true;
    
    if (enfsnNoFromList != "") {  // 종사자 목록(관리)에서 처리되는 경우
        var dmEnfsnNo = app.lookup("dmEnfsnNo");
        dmEnfsnNo.setValue("enfsnNo", enfsnNoFromList);
        dmEnfsnNo.setValue("userId", userIdFromList);
        
        if (enfsnNoFromList == "0") {  // 종사자 등록일 경우 initValue로 0 을 던짐
            btn6.value = "저장";
            btn5.value = "비밀번호 설정";
            btn24.value = "비밀번호 설정";
            btn2.visible = true;
            ipb25.readOnly = false;
            
        } else { /* 종사자관리목록에서 수정버튼 누른후*/
//            console.log('initValue["USER_ID"]=' + initValue["USER_ID"] + "]");
            if (initValue != null && initValue["USER_ID"] == "") {
                btn6.value = "수정";
                btn5.value = "비밀번호 설정";
                btn24.value = "비밀번호 설정";
                btn2.visible = true;
                ipb25.readOnly = false;
                
            }
            
            btn25.visible = true;
        }
        
        btn17.visible = false;
        app.lookup("btn3").visible = true;
    
    } else {  // 내 정보 수정에서 넘어온 경우
        var appheader = app.lookup("appheader");
        if (!appheader.visible) {
            appheader.visible = true;
        }
        
        ipb25.focus();
    }
    
    deleteCookie("userCreated");
  
    var initValue = "";
    
    util.Submit.send(app, "subOnload2", function(pbSuccess) {
        if (pbSuccess) {
            //dvRootMenu에 사용하는 업무단위 리스트 가져옴 - 종사자 추가 데이터 관련..
            //시스템별 겸직
            var dvRootMenu = app.lookup("dvRootMenu");
            var dsEffeSystem = app.lookup("dsEffeSystem");
            for(var i = 0; i < dvRootMenu.getRowCount(); i++){
                var unitCd = dvRootMenu.getRowData(i).UNT_TASKWK_SE_CD; // 단위업무구분코드
                if(unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06" || unitCd == "U11"){
                    var rowData = {
                        UNT_TASKWK_SE_CD : unitCd,
                        UNT_TASKWK_SE_NM : dvRootMenu.getRowData(i).TOP_MENU_NM
                    }
                    dsEffeSystem.addRowData(rowData);
                }
            }
            enfsnInfoAddInfo();
        }
    });
    
    //util.Submit.send(app, "subOnload", function(pbSuccess) {
        //if (pbSuccess) {
            
            //app.lookup("cmnemailaddr3").dsDomain = app.lookup("dsEmailDomains");
            
            //var newRowData = {
                //"CMMNS_CD_VALUE_NM": " 선택 ",
                //"CMMNS_CD_VALUE": "",
            //};
                
    //            app.lookup("dsJbpsSeCd").insertRowData(0, false, newRowData);
                //app.lookup("dsYngbgsCmpnSeCd").insertRowData(0, false, newRowData);
                //app.lookup("dsRtrmCsSeCd").insertRowData(0, false, newRowData);
                //app.lookup("dsMajorSeCd").insertRowData(0, false, newRowData);
                //app.lookup("dsLastAcbgSeCd").insertRowData(0, false, newRowData);
                
                app.lookup("cmb48").selectItem(0);            
                app.lookup("cmb17").selectItem(0);            
                app.lookup("cmb16").value = "";
                app.lookup("cmb17").value = "";
                app.lookup("cmb16").selectItem(0);
                app.lookup("cmb17").selectItem(0);            
                app.lookup("cmb6").selectItem(0);            
            
            //var dmUserInfo = app.lookup("dmUserInfo");
            //if (dmUserInfo.getValue("PERSONAL_INFO_RIGHTS") == "1") {
                
                subWorker();
                
            //} else {
                
                //util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberInfoModifyPassword", "비밀번호 재확인" , 550, 200, function(/*cpr.events.CUIEvent*/ e) {
                    
                    /*
                     * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
                     * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
                     */        
                    //**@type cpr.controls.Dialog*/
                    //var dialog = e.control;
                    //var returnValue = dialog.returnValue;                
                   
                    /*
                     * returnValue 처리
                     * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
                     */        
                    //if (!ValueUtil.isNull(returnValue) && returnValue) {
                        //if (returnValue == "1") {
                            //util.Msg.alert(app, "성공");

                            //subWorker();
                        //}
                       
                    //} else {
                        // 마이페이지 화면을 닫는다
                        //util.closeSelectMainMenu(app);
                    //}
                           
                //}, initValue, {
                    //headerVisible : false
                //}, "msg-pop");
                
            //}   
        //}
    //});

}

function subWorker() {

    var grp6 = app.lookup("grp6");
    grp6.visible = true;
    
    // 종사자 등록일 경우
    if (enfsnNoFromList == "0") {
        app.lookup("grpCont8").visible = true;
        
    } else {
    util.Submit.send(app, "subWorker", function(pbSuccess) {

        if (pbSuccess) {
            
            util.Control.redraw(app, ["grp7", "cmnemailaddr3"]);
            
            var dmWorker = app.lookup("dmWorker");
            
            // 종사자 등록일 경우
            //if (enfsnNoFromList == "0") {
                
                /* 저장후 visible처리  변경*/
                //if(dmWorker.getDatas().PRVUSE_JOIN_SCRIN_YN == '' || dmWorker.getDatas().PRVUSE_JOIN_SCRIN_YN == null){
                    //app.lookup("grpCont8").visible = true;
                //}else{
                    //app.lookup("grpCont8").visible = false;
                //}
                
            // 전용 가입인 경우
            //} else 
            if (dmWorker.getValue("PRVUSE_JOIN_SCRIN_YN") == "Y") {
                app.lookup("grpCont9").visible = true;
                
                onRdb1SelectionChange(null, dmWorker.getValue("OGDP_INST_NO"));
                
                // 수정인경우 보여주면서 UPDATE 못하도록
                if(msCrudType == "UPDATE"){
                     var sPrvuseJoinSeCd = app.lookup("dmWorker").getDatas().PRVUSE_JOIN_SE_CD;
                     var condition1 = 'value == ' + sPrvuseJoinSeCd;
                     app.lookup("rdb1").setFilter(condition1);
                     
                     

                    // 전용가입은 한국청소년상담복지개발원(02)에만 ERP 사번 입력 표시 - 이지섭
                    var vcGrp44 = app.lookup("grp44");
                    var vcGrp44Layout = vcGrp44.getLayout();
                    if (sPrvuseJoinSeCd == '02') {
                        vcGrp44Layout.setRowVisible(12, true);
                    } else {
                        vcGrp44Layout.setRowVisible(12, false);
                        app.lookup("dmWorker").setValue("ERP_EMPLA_NO", "");
                    }
                                     
                }
                
            // 일반 가입인 경우
            } else {
                app.lookup("tab1").visible = true;
                dmWorker.setValue("PRVUSE_JOIN_SCRIN_YN", "N");
                onCmb15SelectionChange2(null, dmWorker.getValue("OGDP_INST_NO"));
            }
            
            if (dmWorker != null) {
                enfsnNo = dmWorker.getValue("ENFSN_NO");
                
                var dmEnfsnNo = app.lookup("dmEnfsnNo");
                dmEnfsnNo.setValue("INDV_IDNTFC_NO", dmWorker.getValue("INDV_IDNTFC_NO"));
            }
            
            //console.log("JBPS_NM", app.lookup("dmWorker").getValue("JBPS_NM"));
            //console.log("JBPS_SE_CD", app.lookup("dmWorker").getValue("JBPS_SE_CD"));
            app.lookup("cmb1").enabled = false;
            if(dmWorker.getValue("GROUP_AUTHRT_SE_CD") == "340"){
                app.lookup("cmb3").enabled = true;
            } else {
                app.lookup("cmb3").enabled = false;
            }
            app.lookup("cmb3").value = dmWorker.getValue("AUTHRT_SE_CD");
            //app.lookup("grp74").enabled = false;
            //app.lookup("grp74").readOnly = true;
            //app.lookup("cmb3").style.addClass("non-readonly");
            
            atfino = dmWorker.getValue("ATFINO");
            
            var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
            cmnsinglefileupload2.setAppProperty("atfino", atfino);
            cmnsinglefileupload2.setAppProperty("atcmflClNm", "서명사진");
            cmnsinglefileupload2.callAppMethod("getFiles");
            
            var cmnsinglefileupload4 = app.lookup("cmnsinglefileupload4");
            cmnsinglefileupload4.setAppProperty("atfino", atfino);
            cmnsinglefileupload4.setAppProperty("atcmflClNm", "서명사진");
            cmnsinglefileupload4.callAppMethod("getFiles");
            
            var untTaskwkSeCd = dmWorker.getValue("UNT_TASKWK_SE_CD");
            var ipb31 = app.lookup("ipb31");  // 깃플챗 아이디
            var opt58 = app.lookup("opt58");
            if (untTaskwkSeCd == "U11") {
                ipb31.readOnly = false;
                ipb31.visible = true;
                opt58.visible = true;
                app.lookup("grp7").getLayout().setRowVisible(13, true);
            } else {
                //ipb31.value = "";
                ipb31.readOnly = true;
                ipb31.visible = false;
                opt58.visible = false;
                app.lookup("grp7").getLayout().setRowVisible(13, false);
            }
        }
        
        /* 2023-02-10 YOO.CHI.HOON 부서,직위 기타 추가*/
        var grpVal = '';
        var cmbVal = '';
        var ipbVal = '';
        for(var i = 0; i < etcCtrlIdx.length; i++){
            for(var j = 0; j < etcCtrlIdx[i].length; j++){
                grpVal = etcCtrlIdx[i][0];
                cmbVal = etcCtrlIdx[i][1];
                ipbVal = etcCtrlIdx[i][2];
            }
            formRowVisible_fn(grpVal, cmbVal, ipbVal); 
        }
        
    });
    }
}

function enfsnInfoAddInfo(){
//    console.log("dmEnfsnNo = ", app.lookup("dmEnfsnNo").getDatas());
    util.Submit.send(app, "subSelectEnfsn", function(pbSuccess) {
        if (pbSuccess) {
            /*
            // 종사자 추가 정보 조회
            var dsAplyInstList = app.lookup("dsAplyInstList"); // 권한이 있는 단위시스템 List
            var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo"); // 추가 정보가 있는 단위시스템 List
            for(var i = 0; i < dsAplyInstList.getRowCount(); i++){
                var untCd = dsAplyInstList.getValue(i, "UNT_TASKWK_SE_CD");
                var existYn = false;
                for(var j = 0; j < dsCnterEnfsnInfo.getRowCount(); j++){
                    if(untCd == dsCnterEnfsnInfo.getValue(j, "CNTER_PRECON_UNT_TASKWK_SE_CD")){
                        existYn = true;
                    }
                }
                if(!existYn){
                    if(enfsnNo == ""){
                        enfsnNo  = util.Auth.getUserInfo(app, "ENFSN_NO");              // 종사자번호
                    }
                    var rowData = {"ENFSN_NO" : enfsnNo, "CNTER_PRECON_UNT_TASKWK_SE_CD" : untCd}
                    //dsCnterEnfsnInfo.addRowData(rowData);
                }
            }
            */
            var dsAplyInstList = app.lookup("dsAplyInstList"); // 권한이 있는 단위시스템 List
            if(dsAplyInstList.getRowCount() == 1){
                app.lookup("rdb8").selectItem(0);
            }
            tabVisible();
        }
    });
}


/*
 * 종사자 관련 테이블에 filter 셋팅
 */
function datasetFilter(){
    //var untTaskwk = app.lookup("rdb8").value; // 선택된 단위 시스템
    var instNo = app.lookup("rdb8").value; // 선택된 기관번호
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    
    dsCnterEnfsnInfo.clearFilter();
    dsCnterEnfsnInfo.setFilter("CNTER_INST_NO == '" + instNo + "'");
    //console.log(dsCnterEnfsnInfo.getRowDataRanged());
    app.lookup("dsCnterEnfsnCerti").setFilter("CNTER_INST_NO == '" + instNo + "'");
    app.lookup("dsCnterEnfsnTrnngEdu").setFilter("CNTER_INST_NO == '" + instNo + "'");
    app.lookup("dsCnterEnfsnYngbgsPrvateCerti").setFilter("CNTER_INST_NO == '" + instNo + "'");
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    dmCnterEnfsnInfo.clear();
    dsCnterEnfsnInfo.copyToDataMap(dmCnterEnfsnInfo, 0);
    
    // 직위 ~ 최종학력까지의 정보는 기존 데이터가 없는 경우 copy 
    var columns = ["JBPS_SE_CD","JBPS_ETC_CN","YNGBGS_CMPN_SE_CD","RTRM_CS_SE_CD","RTRM_CS_ETC_CN","LABOR_SHAPE_SE_CD"
        ,"ENFSN_WORK_SHAPE_SE_CD","FTE_YN","FT_YN","CTS_INST_NM","CTS_INST_JBPS_NM","EMPMN_INFO_MAJOR_SE_CD"
        ,"EMPMN_INFO_MAJOR_SE_ETC_CN","SUBJCT_NM","LAST_ACBG_SE_CD"];
    for(var i = 0; i < columns.length; i++){
        if(ValueUtil.isNull(dsCnterEnfsnInfo.getValue(0, columns[i]))){
            //dsCnterEnfsnInfo.setValue(0, columns[i], dmCnterEnfsnInfo.getValue(columns[i]));
        }
    }        
    // 콤보박스 redraw
    for(var i = 28; i <= 32 ; i++){
        var cmbId = "cmb"+i;
        app.lookup(cmbId).redraw();
    }
    
    // radio redraw
    for(var i = 3; i <= 7 ; i++){
        var rdbId = "rdb"+i;
        app.lookup(rdbId).redraw();
    }
    
    // input redraw
    for(var i = 18; i <= 24 ; i++){
        var ipbId = "ipb"+i;
        if(i != 20){
            app.lookup(ipbId).redraw();    
        }
    }
    //console.log("dmCnterEnfsnInfo = ", app.lookup("dmCnterEnfsnInfo").getDatas());
    app.lookup("dti22").redraw();
    app.lookup("dti24").redraw();
}

function email_check( email ) { 
    var regex=/([\w-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/; 
    return (email != null && email != '' && email != 'undefined' && regex.test(email)); 
}

function testf1() {
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
    var atfino1 = cmnsinglefileupload2.getAppProperty("atfino");
    if (atfino1 != null && atfino1 != "") {
        atfino = atfino1;
    }

    var cmnsinglefileupload4 = app.lookup("cmnsinglefileupload4");
    cmnsinglefileupload4.setAppProperty("atfino", atfino);
    cmnsinglefileupload4.setAppProperty("atcmflClNm", "서명사진");
    cmnsinglefileupload4.callAppMethod("getFiles");
    
    //var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    //cmnsinglefileupload3.setAppProperty("atcmflClNm", "증명사진");
    //cmnsinglefileupload3.callAppMethod("send", testf2);
    
    //test1 = true;
    
    //if (test1 && test2) {
        saveWorker();
    //}
}

function saveWorker() {
    
    var dmWorker = app.lookup("dmWorker");
    
    dmWorker.setValue("ATFINO", atfino);
    
    // 추가정보 5개 시스템에 대한 validation 체크
    //var dsEffeSystem = app.lookup("dsEffeSystem");
    var dsAplyInstList= app.lookup("dsAplyInstList");
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    var columns = dsCnterEnfsnInfo.getColumnNames();
    
    for (var l = 0; l < columns.length; l++) {
        dsCnterEnfsnInfo.setValue(0, columns[l], dmCnterEnfsnInfo.getValue(columns[l]));
    }
    
    if (dsAplyInstList.getRowCount() > 0) { // 추가정보 5개 시스템에 권한이 있는 경우
        
        dsCnterEnfsnInfo.clearFilter();
        var validation = false;
        for (var i = 0; i < dsCnterEnfsnInfo.getRowCount(); i++) {
            for (var j = 0; j < columns.length; j++) {
                if (columns[j] != "ENFSN_NO" && columns[j] != "CNTER_INST_NO" && columns[j] != "CNTER_INST_NM" && columns[j] != "CNTER_PRECON_UNT_TASKWK_SE_CD") {
                    if (dsCnterEnfsnInfo.getValue(i, columns[j]) != "") { // 사용자가 입력한 데이터가 있음
                        validation = true;
                    }
                }
            }
            if (validation) {
                if(dsCnterEnfsnInfo.getValue(i, "FTE_YN") == "" || dsCnterEnfsnInfo.getValue(i, "FT_YN") == "" ){
                    var untTaskWkNm = ""; // 단위업무시스템 명
                    for(var k = 0; k < dsAplyInstList.getRowCount(); k++){
                        if(dsCnterEnfsnInfo.getValue(i, "CNTER_INST_NO") == dsAplyInstList.getValue(k, "INST_NO")){
                            untTaskWkNm = dsAplyInstList.getValue(k, "INST_NM");
                            validation = false;
                            var alertMsg = untTaskWkNm+"의 상근여부와 전임여부를 선택하세요."
                            util.Msg.alert(app, alertMsg);
                            return;
                        }
                    }
                } else {
                    validation = false;
                }
                if(ValueUtil.isNull(dsCnterEnfsnInfo.getValue(i, "CNTER_PRECON_UNT_TASKWK_SE_CD"))){
                    var fInstNo = dsCnterEnfsnInfo.getValue(i, "CNTER_INST_NO");
                    var fRow = dsAplyInstList.findFirstRow("INST_NO == '" + fInstNo + "'").getIndex();
                    dsCnterEnfsnInfo.setValue(i, "CNTER_PRECON_UNT_TASKWK_SE_CD", dsAplyInstList.getValue(fRow, "UNT_TASKWK_SE_CD"));
                }
            } else {
                dsCnterEnfsnInfo.deleteRow(i);
                dsCnterEnfsnInfo.commit();
            }
        }
    }

    datasetFilter();
    // 추가정보 5개 시스템에 대한 validation 체크 끝
    
    var subSave = app.lookup("subSave");
    if (app.lookup("btn6").value == "저장") {
        subSave.action = "/isry/itgcm/sysmgmt/userjoin/saveWorker.do";
    }
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            //var subCheck = app.lookup("subCheck");
            //var appId = subCheck.getMetadata("uri");
            //var msg = subCheck.getMetadata("msg");
            
            //if (msg != null) {
                //alert(msg);
            //} else {

            var dmMemberInfoCheck = app.lookup("dmMemberInfoCheck");
            
            //alert(dmMemberInfoCheck.getValue("resultStr"));
            
            if (dmMemberInfoCheck != null && dmMemberInfoCheck.getValue("resultStr") != null && dmMemberInfoCheck.getValue("resultStr") != "") {
                util.Msg.alert(app, dmMemberInfoCheck.getValue("resultStr"));
            } else {
                
                /* 화면조회용 셋팅*/
                app.lookup("dmEnfsnNo").setValue("enfsnNo"       , app.lookup("subSave").getMetadata("ENFSN_NO"));
                app.lookup("dmEnfsnNo").setValue("userId"        , app.lookup("subSave").getMetadata("USER_ID"));
                app.lookup("dmEnfsnNo").setValue("INDV_IDNTFC_NO", app.lookup("subSave").getMetadata("INDV_IDNTFC_NO"));
                
                var grp6 = app.lookup("grp6");
                grp6.visible = true;
                
                if (app.lookup("btn6").value == "저장") {
                    
                    //util.Msg.alert(app, "저장되었습니다.");
                    util.Msg.alert(app, "저장되었습니다.", null, function() {
                        app.close();
                    });
                    
                    if(msCrudType == "CREATE"){
                        
                    }
                    
                    
                } else {
                    util.Msg.alert(app, "수정되었습니다.");
                }
                
                test1 = false;
                test2 = false;
                
                /* 화면조회*/
                //subWorker();
                onBodyLoad();  
            }
        }
    });
}



/*
 * "수정" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click2(e){
    var btn6 = e.control;
//    console.log("ds = ", app.lookup("dsCnterEnfsnInfo").getRowDataRanged());
    var memberType = util.Auth.getUserInfo(app, "MEMBER_TYPE");
    var dmUserInfo = app.lookup("dmUserInfo");
    var userType = dmUserInfo.getValue("USER_TYPE");
//  console.log("memberType", memberType);
    
    //if (memberType == "기관") {
    if (userType == "INSTITUTE") {
        
        var dmOrgDetail = app.lookup("dmOrgDetail");
        
        var ipb53 = app.lookup("ipb91");  // 사용자 아이디
        
        var ipb49 = app.lookup("ipb43");  // 비밀번호
        var ipb33 = app.lookup("ipb44");  // 비밀번호 확인
        
        if ((!ValueUtil.isNull(ipb53.value) && ipb53.readOnly == false) || 
            (!ValueUtil.isNull(ipb49.value) || !ValueUtil.isNull(ipb33.value))) {
            
            if (ipb49.value == null || ipb49.value == "") {
                util.Msg.alert(app, "비밀번호를 입력해주시기 바랍니다.");
                return;
            }
            if (ipb33.value == null || ipb33.value == "") {
                util.Msg.alert(app, "확인 비밀번호를 입력해주시기 바랍니다.");
                return;
            }
            if (ipb49.value != ipb33.value) {
                util.Msg.alert(app, "비밀번호와 확인 비밀번호가 다릅니다.");
                return;
            }
            
            //var regExpPassword = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[\W_]).{8,30}$/;
            
            //if (!regExpPassword.test(ipb49.value)) {
                //util.Msg.alert(app, "비밀번호는 영문자, 숫자, 특수문자를 모두 사용하여, 8자 이상, 30자 이하로 설정하십시오.");
                //return;
            //}
        }
        
        if (ValueUtil.isNull(dmOrgDetail.getValue("INST_NM"))) {
            util.Msg.alert(app, "기관명을 입력해주시기 바랍니다.");
            return;
        }
        
        if (ValueUtil.isNull(dmOrgDetail.getValue("INST_TYPE_SE_CD"))) {
            util.Msg.alert(app, "기관 유형을 입력해주시기 바랍니다.");
            return;
        }
        
        if (
            ValueUtil.isNull(dmOrgDetail.getValue("RGN_CD")) ||
            ValueUtil.isNull(dmOrgDetail.getValue("CTPV_LINK_PBADMS_RGN_CD")) ||
            ValueUtil.isNull(dmOrgDetail.getValue("SGG_LINK_PBADMS_RGN_CD")) ||
            ValueUtil.isNull(dmOrgDetail.getValue("EMD_LINK_PBADMS_RGN_CD"))
        ) {
            if (ValueUtil.isNull(dmOrgDetail.getValue("BPLC_ZIP"))) {
                util.Msg.alert(app, "사업장 주소를 입력해주시기 바랍니다.");
            } else {
                util.Msg.alert(app, "누락된 주소 정보가 있습니다.\n사업장 주소를 재입력해주시기 바랍니다.");
            }
            return;
        }
        
        
        if (ValueUtil.isNull(dmOrgDetail.getValue("RPRSV_NM_ENCPT"))) {
            util.Msg.alert(app, "대표자명을 입력해주시기 바랍니다.");
            return;
        }
        
        if (ValueUtil.isNull(dmOrgDetail.getValue("RPRS_TELNO"))) {
            util.Msg.alert(app, "대표 전화번호를 입력해주시기 바랍니다.");
            return;
        }
        
        util.Submit.send(app, "subSaveInstitute", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "수정되었습니다.");
            }
        });
        
        
    //} else if (memberType == "청소년" || memberType == "보호자") {
    } else if (userType == "YOUTH" || userType == "GUARDIAN") {
    
        
        var dmMemberInfo = app.lookup("dmMemberInfo");
        
        if (!ValueUtil.isNull(app.lookup("ipb34").value) && !ValueUtil.isNull(app.lookup("ipb35").value)) {
            dmMemberInfo.setValue("EML_ADDR", app.lookup("ipb34").value + "@" + app.lookup("ipb35").value);
        }
        
        var ipb53 = app.lookup("ipb53");  // 사용자 아이디
        
        //if (ipb53.readOnly == false && !ValueUtil.isNull(ipb53.value) && opt1.value != "사용 가능") {
            //util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
            //return;
        //}
        
        var ipb52 = app.lookup("ipb52");  // 성명
        if (ipb52.value == null || ipb52.value.trim() == "") {
            util.Msg.alert(app, "성명을 입력해주시기 바랍니다.");
            return;
        }
        
        var ipb49 = app.lookup("ipb49");  // 비밀번호
        var ipb33 = app.lookup("ipb33");  // 비밀번호 확인
        
        if ((!ValueUtil.isNull(ipb53.value) && ipb53.readOnly == false) || 
            (!ValueUtil.isNull(ipb49.value) || !ValueUtil.isNull(ipb33.value))) {
            
            if (ipb49.value == null || ipb49.value == "") {
                util.Msg.alert(app, "비밀번호를 입력해주시기 바랍니다.");
                return;
            }
            if (ipb33.value == null || ipb33.value == "") {
                util.Msg.alert(app, "확인 비밀번호를 입력해주시기 바랍니다.");
                return;
            }
            if (ipb49.value != ipb33.value) {
                util.Msg.alert(app, "비밀번호와 확인 비밀번호가 다릅니다.");
                return;
            }
            
            //var regExpPassword = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[\W_]).{8,30}$/;
            
            //if (!regExpPassword.test(ipb49.value)) {
                //util.Msg.alert(app, "비밀번호는 영문자, 숫자, 특수문자를 모두 사용하여, 8자 이상, 30자 이하로 설정하십시오.");
                //return;
            //}
        }
        
        var dti10 = app.lookup("dti10");  // 생년월일
        if (dti10.value == null || dti10.value.trim() == "") {
            util.Msg.alert(app, "생년월일을 입력해주시기 바랍니다.");
            return;
        }
        
        var rdb12 = app.lookup("rdb12");  // 성별
        if (rdb12.value == null || rdb12.value.trim() == "") {
            util.Msg.alert(app, "성별을 입력해주시기 바랍니다.");
            return;
        }
        
        if (userType == "YOUTH" && !fullFourteen) {
            if (ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM"))) {
                util.Msg.alert(app, "보호자 성명을 입력해주시기 바랍니다.");
                return;
            }
            if (ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) {
                util.Msg.alert(app, "보호자 휴대전화 번호를 입력해주시기 바랍니다.");
                return;
            }
            var dmResult = app.lookup("dmResult");
            if (dmResult.getValue("RESULT") != "1") {
                util.Msg.alert(app, "보호자 휴대전화 인증을 실행해주시기 바랍니다.");
                return;
            }
        }
        
        util.Submit.send(app, "subSaveYouthGuardian", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "수정되었습니다.");
            }
        });
    
    } else {  // 종사자
    
//        console.log("========== 종사자 저장 유효성 시작 ==========");

        if(app.lookup("dmWorker").getValue("PRVUSE_JOIN_SCRIN_YN") == "Y"){
            
            if (app.lookup("ipb5").readOnly == false && app.lookup("dmWorker").getValue("ID_DUPLICATE_CHECK") == '') {
                util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
                return;
            } else if (app.lookup("ipb5").readOnly == false && app.lookup("dmWorker").getValue("ID_DUPLICATE_CHECK") == "사용 불가") {
                util.Msg.alert(app, "중복된 아이디입니다. 새로운 아이디를 입력 후 아이디 중복확인 바랍니다.");
                return;
            }
            /* 비밀번호*/
            if (!app.lookup("ipb5").readOnly && app.lookup("btn23").enabled) {
                util.Msg.alert(app, "비밀번호 설정이 되지 않았습니다.\n비밀번호 설정을 해주시기 바랍니다.");
                return;
            }
            
            /* 탭 유효성 추가*/
            if (!util.validate(app, "grp38")) return false; // 기본정보
            
        }else if(app.lookup("dmWorker").getValue("PRVUSE_JOIN_SCRIN_YN") == "N"){
            /* 2023-02-08 YOO.CHI.HOON 저장정 아이디,비밀번호 확인사항 체크*/
            /* 아이디여부*/
            if (app.lookup("ipb25").readOnly == false && app.lookup("dmWorker").getValue("ID_DUPLICATE_CHECK") == '') {
                util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
                return;
            } else if (app.lookup("ipb25").readOnly == false && app.lookup("dmWorker").getValue("ID_DUPLICATE_CHECK") == "사용 불가") {
                util.Msg.alert(app, "중복된 아이디입니다. 새로운 아이디를 입력 후 아이디 중복확인 바랍니다.");
                return;
            }
            /* 비밀번호*/
            if (!app.lookup("ipb25").readOnly && app.lookup("btn2").enabled) {
                util.Msg.alert(app, "비밀번호 설정이 되지 않았습니다.\n비밀번호 설정을 해주시기 바랍니다.");
                return;
            }
            
            /* 탭 유효성 추가*/
            if (!util.validate(app, "grp7")) return false; // 기본정보
        }
        
        /* 2023-02-08 YOO.CHI.HOON 화면TAB 기본 셋팅 변경
         * 추가정보(센터현황) : U02,U03,U04,U05,U06,U11"          
         * 학력정보, 자격정보, 근무이력 : U07,U08,U09,U10 
         */
        var unitCd = app.lookup("cmb15").value;
    //    var orgCd = app.lookup("cmb18").value;    
        if(unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06" || unitCd == "U11"){
//            if (!util.validate(app, "grp4")) return false; /* 추가정보*/
        } else if(unitCd == "U07" || unitCd == "U08" || unitCd == "U09" || unitCd == "U10"){
    
        }
        
        var dmWorker = app.lookup("dmWorker");
        if (dmWorker.getValue("PRVUSE_JOIN_SCRIN_YN") == "Y" && ValueUtil.isNull(app.lookup("rdb1").value)) {
            util.Msg.alert(app, "상단의 종사자 전용 구분을 선택해주시기 바랍니다.");
            return;
        }
        
        if(ValueUtil.isNull(dmWorker.getValue("JBPS_SE_CD"))){
            util.Msg.alert(app, "직위명을 입력해주시기 바랍니다.");
            return;
        }
        
        var userCreated = getCookie("userCreated") == "1" ? true : false;
        
        if (enfsnNoFromList == "0" && dmWorker.getValue("USER_ID") != null && dmWorker.getValue("USER_ID") != "" && userCreated == false) {
            util.Msg.alert(app, "비밀번호를 먼저 설정해주시기 바랍니다.");
            return;
        }
        
        var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
        cmnsinglefileupload2.setAppProperty("atcmflClNm", "서명사진");
        
        /* 2023-02-08 YOO.CHI.HOON 저장 confirm 추가*/
        var psTitle = '종사자 저장';
        var psMsgId = '';
        var crudInfo = '';
        
        if (msCrudType == "CREATE") {
            crudInfo = '입력하신 정보를 저장 하시겠습니까?';
        } else {
            crudInfo = '입력하신 정보를 수정 하시겠습니까?';
        }
        psMsgId = crudInfo;
        
        util.Msg.confirm(app, psMsgId, null, function(e) {
            /* pfOkCallbackFn*/
            cmnsinglefileupload2.callAppMethod("send", testf1);
        }, function(e) {
            /* pfCancleCallbackFn*/
        }, psTitle, null, true);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb15SelectionChange2(e, val){
    //var cmb15 = e.control;
    
    var cmb15 = app.lookup("cmb15");
    if (cmb15.value == "" || cmb15.value == null) {
        app.lookup("grp24").enabled = false;
        app.lookup("cmb48").enabled = false;
        app.lookup("cmb18").selectItem(0);
        
        app.lookup("grp48").getLayout().setColumnVisible(0, true);
        app.lookup("grp48").getLayout().setColumnVisible(1, false);
        app.lookup("cmb19").enabled = false;
        app.lookup("ipb3").value = null;
        app.lookup("cmb48").selectItem(0);
        return;
    }      
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", cmb15.value);
    dmListParam.setValue("unitTaskWork", cmb15.value);    
    dmListParam.setValue("groupAuthrtSeCd", app.lookup("cmb1").value);    
    dmListParam.setValue("msCrudType", msCrudType);
    
    var instNo = app.lookup("dmWorker").getValue("OGDP_INST_NO");
    
    if (instNo != null && instNo != "") {
        dmListParam.setValue("instNo", instNo);
    }
    
    var ipb31 = app.lookup("ipb31");  // 깃플챗 아이디
    var opt58 = app.lookup("opt58");
    if (cmb15.value == "U11") {
        ipb31.readOnly = false;
        ipb31.visible = true;
        opt58.visible = true;
        app.lookup("grp7").getLayout().setRowVisible(13, true);        
    } else {
        //ipb31.value = "";
        ipb31.readOnly = true;
        ipb31.visible = false;
        opt58.visible = false;
        app.lookup("grp7").getLayout().setRowVisible(13, false);        
    }
    
    /* 소속기관 콤보박스*/
    if(msCrudType == "CREATE"){
        util.Control.setEnable(app, true, ["grp24", "cmb48"]);       /* "소속기관" ,"직위"*/
    }
    
    var authSeCd     = app.lookup("dmWorker").getValue("AUTHRT_SE_CD");             /* 권한코드*/
    var jbpsSeCd     = app.lookup("dmWorker").getValue("JBPS_SE_CD");               /* 직위*/
    var prvuseJoinYn = app.lookup("dmWorker").getValue("PRVUSE_JOIN_SCRIN_YN");     /* 조회한 전용가입여부*/ 
    
    util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
        if (pbSuccess) {

            var dsOrganization = app.lookup("dsOrganization");
            
            dsOrganization.clearFilter();
            
            if (val != null && val != "") {
                var cnt = dsOrganization.getConditionalRowCount("INST_NO == " + val);
                if (val != "0" && cnt == 0) {
                    val = null;
                }
            } else {
                val = null;
            }
            
            var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
            var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
            var dsOrgRegion = app.lookup("dsOrgRegion");
            
            dsOrgRegionSido.clear();
            dsOrgRegionSgg.clear();
            
            var rowDatas = dsOrgRegion.getRowDataRanged();
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                    dsOrgRegionSido.pushRowData(newRowData);
                    dsOrgRegionSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
    
            var cmb2 = app.lookup("cmb16");
            cmb2.value = "";
            var cmb3 = app.lookup("cmb17");
            cmb3.value = "";
            var cmb4 = app.lookup("cmb18");
            cmb4.value = val == null ? "" : val;
            if (val != null) {
                var dmWorker = app.lookup("dmWorker");

//                onCmb18SelectionChange2(null, dmWorker.getValue("OGDP_DEPT_CD"));
                setDept(dmWorker.getValue("OGDP_INST_NO"), 'cmb19', 'ipb3');
            }
            util.Control.redraw(app, ["cmb16", "cmb17", "cmb18"]);
            
            /* 시도*/
            if(dsOrgRegion.getRowCount() == 1){
                app.lookup("cmb16").selectItem(1);
                app.lookup("cmb17").selectItem(1);
            }
            
            /* 소속기관*/
            if(dsOrganization.getRowCount() == 1){
                var instNo = dsOrganization.getRowData(0).INST_NO;
                setTimeout(function(){
                    app.lookup("dmWorker").setValue("OGDP_INST_NO", instNo);
                    app.lookup("cmb18").redraw();
                    
                    setDept(instNo, 'cmb19', 'ipb3');
                }, 500);
            }

            if(msCrudType == "CREATE"){
                /* 2023-02-20 YOO.CHI.HOON 권한구분코드*/
                var dsAuthrtSeCd = app.lookup("dsAuthrtSeCd");
                dsAuthrtSeCd.clearFilter();
                app.lookup("cmb3").selectItem(1);
                app.lookup("cmb3").enabled = true;
                
                var dsCommParam = app.lookup("dsCommParam");
                dsCommParam.clear();
                var insertRow = dsCommParam.insertRow(1);
                var newRowData = {
                    "CMMNS_ID": "JBPS_SE_CD",
                    "UNIT_CODE": cmb15.value,
                    "DS_NAME": "dsJbpsSeCd2"
                };
                insertRow.setRowData(newRowData);                
                
                util.Submit.send(app, "subSelectCommonCodeUnit", function(pbSuccess) {
                    if (pbSuccess) {
                    }
                });                                            
            }            
            /* 담당업무 셋팅 종사자관리수정(UPDATE)*/
            if(msCrudType == "UPDATE"){

                var dsCommParam = app.lookup("dsCommParam");
                dsCommParam.clear();
                var insertRow = dsCommParam.insertRow(1);
                var newRowData = {
                    "CMMNS_ID": "JBPS_SE_CD",
                    "UNIT_CODE": cmb15.value,
                    "DS_NAME": "dsJbpsSeCd2"
                };
                insertRow.setRowData(newRowData);                
                
                /* 직위구분*/
                util.Submit.send(app, "subSelectCommonCodeUnit", function(pbSuccess) {
                    if (pbSuccess) {
                    util.DataMap.setValue(app, "dmWorker", "JBPS_SE_CD", jbpsSeCd);
                    
                    formRowVisible_fn("grp52", "cmb48", "ipb4");                    
                    }
                });                 
            }            
        }
    });
    app.lookup("rdb8").value = app.lookup("cmb18").value; 
    util.Control.redraw(app, ["rdb8"]);
    tabVisible();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb16SelectionChange2(e){
    var cmb16 = e.control;
    
    var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas", rowDatas);
    var arrTmp = new Array();
    dsOrgRegionSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == cmb16.value && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
                var newRowData = {"SGG_CD": rowDatas[i]["SGG_CD"], "SGG_NM": rowDatas[i]["SGG_NM"]};
                //console.log("newRowData", newRowData);
                dsOrgRegionSgg.pushRowData(newRowData);
                dsOrgRegionSgg.commit();
                arrTmp.push(rowDatas[i]["SGG_CD"]);
            }
        }
    }
    
    var cmb3 = app.lookup("cmb17");
    cmb3.value = "";
    var cmb4 = app.lookup("cmb18");
    cmb4.value = "";
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", app.lookup("dmWorker").getValue("UNT_TASKWK_SE_CD"));
    dmListParam.setValue("engCtpvNm", cmb16.value);
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    
    util.Control.redraw(app, ["cmb17"]);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb17SelectionChange(e){
    var cmb17 = e.control;
    
    var cmb18 = app.lookup("cmb18");
    cmb18.value = "";
    
    var cmb16 = app.lookup("cmb16");
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", app.lookup("dmWorker").getValue("UNT_TASKWK_SE_CD"));
    
    if (cmb17.value != null && cmb17.value != "") {
        //dsOrganization.setFilter("RGN_CD == '" + cmb17.value + "'");
        
        dmListParam.setValue("rgnCd", cmb17.value);
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
    
    } else if (cmb16.value != null && cmb16.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb16.value + "'");

        dmListParam.setValue("engCtpvNm", cmb16.value);
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
        
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb18SelectionChange2(e, val){
    //var cmb18 = e.control;
    //setDept(e.control.value, 'cmb19', 'ipb3');
    setDept(app.lookup("cmb18").value, 'cmb19', 'ipb3');
    
    tabVisible();
}

/*
 * "등록" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    var dmEducation = app.lookup("dmEducation");
    if (dmEducation.getValue("SCHL_NM") == null || dmEducation.getValue("SCHL_NM") == "") {
        util.Msg.alert(app, "학교명을 입력해주시기 바랍니다.");
        return;
    }
    if (dmEducation.getValue("ACBG_SE_CD") == null || dmEducation.getValue("ACBG_SE_CD") == "") {
        util.Msg.alert(app, "학력구분을 선택해주시기 바랍니다.");
        return;
    }
    if (dmEducation.getValue("GRDTN_STTS_SE_CD") == null || dmEducation.getValue("GRDTN_STTS_SE_CD") == "") {
        util.Msg.alert(app, "졸업상태를 선택해주시기 바랍니다.");
        return;
    }
    if (dmEducation.getValue("MTCLTN_YM") == null || dmEducation.getValue("MTCLTN_YM") == "") {
        util.Msg.alert(app, "입학년월을 입력해주시기 바랍니다.");
        return;
    }
    if (!checkDate()) {
        return;
    }
    var dsEducation = app.lookup("dsEducation");
    var dmWorker = app.lookup("dmWorker");
    
    dmEducation.setValue("ENFSN_NO", dmWorker.getValue("ENFSN_NO"));
    dmEducation.setValue("DEL_YN", "N");
    
    //console.log("dmEducation", dmEducation.getDatas());
    
    var mngSn = dmEducation.getValue("MNG_SN");
    var checkCnt = dsEducation.getConditionalRowCount("MNG_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt > 0) {
        var stateObj = dsEducation.getRowIndicesByState(cpr.data.tabledata.RowState.UPDATED);
        dsEducation.updateRow(stateObj[cpr.data.tabledata.RowState.UPDATED][0], dmEducation.getDatas());
    } else {
        var maxMngSn = dsEducation.getConditionalMax(null, "MNG_SN");
        //console.log("maxMngSn", maxMngSn);
        dmEducation.setValue("MNG_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
        dsEducation.insertRowData(0, false, dmEducation.getDatas());
    }
    dsEducation.commit();
    dmEducation.clear();
    util.Control.redraw(app, ["grp5"]);
    
    var btn8 = app.lookup("btn8");
    btn8.value = "등록";
}

/*
 * "초기화" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
    var dmEducation = app.lookup("dmEducation");
    dmEducation.reset();
    
    var dsEducation = app.lookup("dsEducation");
    dsEducation.commit();
    
    util.Control.redraw(app, ["grp5"]);
}

/*
 * "수정" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    var dsEducation = app.lookup("dsEducation");
    var grd2 = app.lookup("grd2");
    
    var dmEducation = app.lookup("dmEducation");
    dmEducation.build(dsEducation.getRowData(grd2.getSelectedRowIndex()));
    dsEducation.commit();
    dsEducation.setRowState(grd2.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp5"]);
    
    var btn8 = app.lookup("btn8");
    btn8.value = "저장";
}

/*
 * "삭제" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    var dsEducation = app.lookup("dsEducation");
    var grd2 = app.lookup("grd2");
    var checkedRows = grd2.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i=0; i < checkedRows.length; i++) {
            grd2.deleteRow(checkedRows[i]);
        }
        dsEducation.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e){
    var dti1 = e.control;
    if (!checkDate()) {
        dti1.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti3ValueChange(e){
    var dti3 = e.control;
    if (!checkDate()) {
        dti3.value = "";
    }
}

function checkDate() {
    var dmEducation = app.lookup("dmEducation");
    var mtcltnYm = dmEducation.getValue("MTCLTN_YM");
    var grdtnYm = dmEducation.getValue("GRDTN_YM");
    
    //console.log("mtcltnYm", mtcltnYm);
    //console.log("grdtnYm", grdtnYm);
    
    if (mtcltnYm != null && mtcltnYm != "" && grdtnYm != null && grdtnYm != "") {
        if (mtcltnYm > grdtnYm) {
            util.Msg.alert(app, "입학년월은 졸업년월보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}



/*
 * "등록" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e){
    var btn16 = e.control;
    
    var dmWork = app.lookup("dmWork");
    if (dmWork.getValue("BGNG_YMD") == null || dmWork.getValue("BGNG_YMD") == "") {
        util.Msg.alert(app, "시작일자를 입력해주시기 바랍니다.");
        return;
    }
    if (dmWork.getValue("WRKPLC_NM") == null || dmWork.getValue("WRKPLC_NM") == "") {
        util.Msg.alert(app, "근무처명을 입력해주시기 바랍니다.");
        return;
    }
    if (dmWork.getValue("WORK_HSTR_INFO_YN") == null || dmWork.getValue("WORK_HSTR_INFO_YN") == "") {
        util.Msg.alert(app, "근무이력정보 여부를 선택해주시기 바랍니다.");
        return;
    }
    if (!checkDate2()) {
        return;
    }
    
    var dsWork = app.lookup("dsWork");
    var dmWorker = app.lookup("dmWorker");
    
    dmWork.setValue("ENFSN_NO", dmWorker.getValue("ENFSN_NO"));
    dmWork.setValue("DEL_YN", "N");
    
    //console.log("dmWork", dmWork.getDatas());
    
    var mngSn = dmWork.getValue("MNG_SN");
    var checkCnt = dsWork.getConditionalRowCount("MNG_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt > 0) {
        var stateObj = dsWork.getRowIndicesByState(cpr.data.tabledata.RowState.UPDATED);
        dsWork.updateRow(stateObj[cpr.data.tabledata.RowState.UPDATED][0], dmWork.getDatas());
    } else {
        var maxMngSn = dsWork.getConditionalMax(null, "MNG_SN");
        //console.log("maxMngSn", maxMngSn);
        dmWork.setValue("MNG_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
        dsWork.insertRowData(0, false, dmWork.getDatas());
    }
    dsWork.commit();
    dmWork.clear();
    util.Control.redraw(app, ["grp22"]);
    
    var btn16 = app.lookup("btn16");
    btn16.value = "등록";
    
    //console.log("dsWork", dsWork.getRowDataRanged());
}

/*
 * "초기화" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e){
    var btn15 = e.control;
    
    var dmWork = app.lookup("dmWork");
    dmWork.reset();
    
    var dsWork = app.lookup("dsWork");
    dsWork.commit();
    
    util.Control.redraw(app, ["grp22"]);
}

/*
 * "수정" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e){
    var btn13 = e.control;
    
    var dsWork = app.lookup("dsWork");
    var grd4 = app.lookup("grd4");
    
    var dmWork = app.lookup("dmWork");
    dmWork.build(dsWork.getRowData(grd4.getSelectedRowIndex()));
    dsWork.commit();
    dsWork.setRowState(grd4.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp22"]);
    
    var btn16 = app.lookup("btn16");
    btn16.value = "저장";
}

/*
 * "삭제" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e){
    var btn14 = e.control;
    
    var dsWork = app.lookup("dsWork");
    var grd4 = app.lookup("grd4");
    var checkedRows = grd4.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i=0; i < checkedRows.length; i++) {
            grd4.deleteRow(checkedRows[i]);
        }
        dsWork.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}


/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti6ValueChange(e){
    var dti6 = e.control;
    
    if (!checkDate2()) {
        dti6.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti8ValueChange(e){
    var dti8 = e.control;
    
    if (!checkDate2()) {
        dti8.value = "";
    }
}

function checkDate2() {
    var dmWork = app.lookup("dmWork");
    var bgngYmd = dmWork.getValue("BGNG_YMD");
    var endYmd = dmWork.getValue("END_YMD");
    
    //console.log("bgngYmd", bgngYmd);
    //console.log("endYmd", endYmd);
    
    if (bgngYmd != null && bgngYmd != "" && endYmd != null && endYmd != "") {
        if (bgngYmd > endYmd) {
            util.Msg.alert(app, "시작일자는 종료일자보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}


//////// 자격 정보 ///////////////////////////////////////////////////////////

function test() {

    var dmQualification = app.lookup("dmQualification");
    
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    var atfino = cmnsinglefileupload1.getAppProperty("atfino");
    
    //console.log("atfino", atfino);
    
    if (dmQualification.getValue("ATFINO") != atfino) {
        dmQualification.setValue("ATFINO", atfino);
    }
    
    setTimeout(function() {
        cmnsinglefileupload1.callAppMethod("removeAllFiles");
        
        var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
        cmnsinglefileview1.callAppMethod("removeAllFiles");
    }, 400);


    
    if (dmQualification.getValue("CERTI_NM") == null || dmQualification.getValue("CERTI_NM") == "") {
        util.Msg.alert(app, "자격증명을 입력해주시기 바랍니다.");
        return;
    }
    if (!checkDate3()) {
        return;
    }
    
    var dsQualification = app.lookup("dsQualification");
    var dmWorker = app.lookup("dmWorker");
    
    var qlfcInfoMngNo = dmWorker.getValue("QLFC_INFO_MNG_NO");
    
    if (qlfcInfoMngNo == null || qlfcInfoMngNo == "" || qlfcInfoMngNo == "0") {
        util.Submit.send(app, "subGetQualificationNo", function(pbSuccess) {
            if (pbSuccess) {
                qlfcInfoMngNo = app.lookup("dmQualificationNo").getValue("QLFC_INFO_MNG_NO");
                dmWorker.setValue("QLFC_INFO_MNG_NO", qlfcInfoMngNo);
                setQualification(qlfcInfoMngNo);
            }
        });
    } else {
        setQualification(qlfcInfoMngNo);
    }

}


/*
 * "등록" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e){
    var btn12 = e.control;
    
    var dmQualification = app.lookup("dmQualification");
    var dsQualification = app.lookup("dsQualification");
    
    var mngSn = dmQualification.getValue("QLFC_INFO_SN");
    var checkCnt = dsQualification.getConditionalRowCount("QLFC_INFO_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt == 0) {
        var maxMngSn = dsQualification.getConditionalMax(null, "QLFC_INFO_SN");
        //console.log("maxMngSn", maxMngSn);
        dmQualification.setValue("QLFC_INFO_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
    }

    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    
    cmnsinglefileupload1.callAppMethod("send", test);
    
}

function setQualification(qlfcInfoMngNo) {
    
    var dmQualification = app.lookup("dmQualification");
    var dsQualification = app.lookup("dsQualification");
    
    dmQualification.setValue("QLFC_INFO_MNG_NO", qlfcInfoMngNo);
    dmQualification.setValue("DEL_YN", "N");
    
    var mngSn = dmQualification.getValue("QLFC_INFO_SN");
    var checkCnt = dsQualification.getConditionalRowCount("QLFC_INFO_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt > 0) {
        var stateObj = dsQualification.getRowIndicesByState(cpr.data.tabledata.RowState.UPDATED);
        dsQualification.updateRow(stateObj[cpr.data.tabledata.RowState.UPDATED][0], dmQualification.getDatas());
    } else {
        var maxMngSn = dsQualification.getConditionalMax(null, "QLFC_INFO_SN");
        //console.log("maxMngSn", maxMngSn);
        //dmQualification.setValue("QLFC_INFO_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
        dsQualification.insertRowData(0, false, dmQualification.getDatas());
    }
    dsQualification.commit();
    
    dmQualification.clear();
    util.Control.redraw(app, ["grp17"]);
    
    var btn12 = app.lookup("btn12");
    btn12.value = "등록";
    
}


/*
 * "초기화" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e){
    var btn11 = e.control;
    
    var dmQualification = app.lookup("dmQualification");
    dmQualification.reset();
    var dsQualification = app.lookup("dsQualification");
    dsQualification.commit();
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    cmnsinglefileupload1.callAppMethod("removeAllFiles");
    var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
    cmnsinglefileview1.callAppMethod("removeAllFiles");
    
    var btn12 = app.lookup("btn12");
    btn12.value = "등록";
    
    util.Control.redraw(app, ["grp17"]);
}

/*
 * "수정" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
    var dsQualification = app.lookup("dsQualification");
    var grd3 = app.lookup("grd3");
    
    var dmQualification = app.lookup("dmQualification");
    dmQualification.build(dsQualification.getRowData(grd3.getSelectedRowIndex()));
    dsQualification.commit();
    dsQualification.setRowState(grd3.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp17"]);
    
    var btn12 = app.lookup("btn12");
    btn12.value = "저장";
    
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    cmnsinglefileupload1.callAppMethod("getFiles");
    
    var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
    cmnsinglefileview1.callAppMethod("getFiles");
    
}

/*
 * "삭제" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
    
    var dsQualification = app.lookup("dsQualification");
    var grd3 = app.lookup("grd3");
    var checkedRows = grd3.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i=0; i < checkedRows.length; i++) {
            grd3.deleteRow(checkedRows[i]);
        }
        dsQualification.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}


function checkDate3() {
    var dmQualification = app.lookup("dmQualification");
    var acqsYmd = dmQualification.getValue("ACQS_YMD");
    var qlfcExpryYmd = dmQualification.getValue("QLFC_EXPRY_YMD");
    
    //console.log("acqsYmd", acqsYmd);
    //console.log("qlfcExpryYmd", qlfcExpryYmd);
    
    if (acqsYmd != null && acqsYmd != "" && qlfcExpryYmd != null && qlfcExpryYmd != "") {
        if (acqsYmd > qlfcExpryYmd) {
            util.Msg.alert(app, "취득일자는 자격 만료일자보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti4ValueChange2(e){
    var dti4 = e.control;
    
    if (!checkDate3()) {
        dti4.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti5ValueChange2(e){
    var dti5 = e.control;
    
    if (!checkDate3()) {
        dti5.value = "";
    }
}

/*
 * "비밀번호 변경" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click2(e){
    var btn5 = e.control;
    
    var ipb25 = app.lookup("ipb25");
    var userId = ipb25.value;
    if (userId == null || userId == "") {
        util.Msg.alert(app, "아이디를 입력해주시기 바랍니다.");
        return;
    }
    
    if (ipb25.readOnly == false && app.lookup("dmWorker").getValue("ID_DUPLICATE_CHECK") != "사용 가능") {
        util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
        return;
    }
    
    var initValue = {USER_ID : userId, ENFSN_NO_FROM_LIST : enfsnNoFromList, 
                MOBILE_NUM : app.lookup("dmWorker").getValue("MBL_TELNO_ENCPT"),
                CRUD_TYPE : msCrudType
                };
    
    var sendApi = "app/itgcms/sysmgmt/05_user/ChangePassword";
    var title = "비밀번호 변경";
    
    if (enfsnNoFromList == "0") {
        sendApi = "app/itgcms/sysmgmt/05_user/ChangePassword3";
        title = "비밀번호 설정(수정중입니다)";
    }
    
    util.Dialog.open(app, sendApi, title, 640, 360, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
                
        if (dialog.returnValue != null && dialog.returnValue != "") {
            var dmWorker = app.lookup("dmWorker");
            dmWorker.setValue("USER_PSWD", dialog.returnValue);
            app.lookup("ipb25").readOnly = true;
            app.lookup("btn2").enabled = false;
            
        }
    
    }, initValue);
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb28SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb28 = e.control;
    var cmb32 = app.lookup("cmb32"); // 청소년동반자구분
    var ipb18 = app.lookup("ipb18"); // 직위기타내용
    if(cmb28.value == "09"){ // 청소년동반자
        cmb32.visible = true;
        ipb18.enabled = false;
        ipb18.value = "";
    } else if(cmb28.value == "99"){ // 기타
        cmb32.visible = false;
        cmb32.value = "";
        ipb18.enabled = true;
    } else {
        cmb32.visible = false;
        cmb32.value = "";
        ipb18.enabled = false;
        ipb18.value = "";
    }
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb29SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb29 = e.control;
    var ipb19 = app.lookup("ipb19");
    if(cmb29.value == "99"){ // 기타
        ipb19.enabled = true;
    } else {
        ipb19.enabled = false;
        ipb19.value = "";
    }
}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb6SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdb6 = e.control;
    var ipb21 = app.lookup("ipb21"); // 겸직기관명
    var ipb22 = app.lookup("ipb22"); // 겸직기관 직위
    if(rdb6.value == "Y"){ // 전임
        ipb21.enabled = false;
        ipb22.enabled = false;
        ipb21.value = "";
        ipb22.value = "";
    } else {
        ipb21.enabled = true;
        ipb22.enabled = true;
    }
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb30SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb30 = e.control;
    var ipb24 = app.lookup("ipb24");
    if(cmb30.value == "99"){
        ipb24.enabled = true;
    } else {
        ipb24.enabled = false;
        ipb24.value = "";
    }
}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb8SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdb8 = app.lookup("rdb8").value;
    var dsAplyInstList = app.lookup("dsAplyInstList");
    var dsUseUnit = app.lookup("dsUseUnit");
    var dsJbpsSeCd = app.lookup("dsJbpsSeCd");
    var vsFilterExp = "";
    if(dsAplyInstList.findFirstRow("INST_NO == '" + rdb8 + "'") != null){
        var fRow = dsAplyInstList.findFirstRow("INST_NO == '" + rdb8 + "'").getIndex();
        var untTaskwkSeCd = dsAplyInstList.getValue(fRow, "UNT_TASKWK_SE_CD");    
        dsUseUnit.setFilter("UNT_TASKWK_SE_CD == '" + untTaskwkSeCd + "'");
    }
    
    for(var i = 0; i < dsUseUnit.getRowCount(); i++){
        var vsCmmsCdVal = dsUseUnit.getValue(i, "CMMNS_CD_VALUE");
        
        vsFilterExp += "CMMNS_CD_VALUE == '" + vsCmmsCdVal + "'";
        
        if(i != dsUseUnit.getRowCount()-1){
            vsFilterExp += " || ";
        }
    }
    dsJbpsSeCd.clearFilter();
    if (vsFilterExp != null && vsFilterExp.trim() != "") {
        dsJbpsSeCd.setFilter(vsFilterExp);
    }
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    //dsCnterEnfsnInfo.clearFilter();
    //if(dmCnterEnfsnInfo.getValue("CNTER_INST_NO") != "" && dmCnterEnfsnInfo.getValue("ENFSN_NO") != ""){
    /*
    if(!ValueUtil.isNull(dmCnterEnfsnInfo.getValue("CNTER_INST_NO")) && !ValueUtil.isNull(dmCnterEnfsnInfo.getValue("ENFSN_NO"))){
        datamapToDataist();    
    } else {
        var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
        for(var i = 0; i < dsCnterEnfsnInfo.getRowCount(); i++){
            if(dsCnterEnfsnInfo.getValue(i, "CNTER_INST_NO") ==  rdb8){
                dsCnterEnfsnInfo.copyToDataMap(dmCnterEnfsnInfo, i);
            }
        }
        datasetFilter();
    }
    */
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    for(var i = 0; i < dsCnterEnfsnInfo.getRowCount(); i++){
        if(dsCnterEnfsnInfo.getValue(i, "CNTER_INST_NO") ==  rdb8){
            dsCnterEnfsnInfo.copyToDataMap(dmCnterEnfsnInfo, i);
        }
    }
    datasetFilter();
    readonlySet();
}

/*
 * dmCnterEnfsnInfo을 dsCnterEnfsnInfo에 담는다
 */
function datamapToDataist(){
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    dsCnterEnfsnInfo.clearFilter();
    var fInstNo = dmCnterEnfsnInfo.getValue("CNTER_INST_NO");
    var fRow = dsCnterEnfsnInfo.findFirstRow("CNTER_INST_NO == '" + fInstNo + "'").getIndex();
    var colNames = dsCnterEnfsnInfo.getColumnNames();
    for(var i = 0; i < colNames.length; i++){
        var colName = colNames[i];
        dsCnterEnfsnInfo.setValue(fRow, colName, dmCnterEnfsnInfo.getValue(colName));
    }
    datasetFilter();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 국가자격증 추가
 */
function onComBtnGrid4Insert(e){
    var comBtnGrid4 = e.control;
    var dsCnterEnfsnCerti = app.lookup("dsCnterEnfsnCerti");
    var row = app.lookup("grd5").getSelectedRowIndex();
    var untCd = app.lookup("rdb8").value;
    var dsAplyInstList = app.lookup("dsAplyInstList");
    var fRow = dsAplyInstList.findFirstRow("INST_NO == '" + untCd + "'").getIndex();
    var untTaskwkSeCd = dsAplyInstList.getValue(fRow, "UNT_TASKWK_SE_CD");
    dsCnterEnfsnCerti.setValue(row, "ENFSN_NO", enfsnNo);
    dsCnterEnfsnCerti.setValue(row, "CNTER_INST_NO", untCd);
    dsCnterEnfsnCerti.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untTaskwkSeCd);
    dsCnterEnfsnCerti.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnCerti.setValue(row, "DEL_YN", "N");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 청소년관련 민간자격증
 */
function onComBtnGrid6Insert(e){
    var comBtnGrid6 = e.control;
    var dsCnterEnfsnYngbgsPrvateCerti = app.lookup("dsCnterEnfsnYngbgsPrvateCerti");
    var row = app.lookup("grd6").getSelectedRowIndex();
    var untCd = app.lookup("rdb8").value;
    var dsAplyInstList = app.lookup("dsAplyInstList");
    var fRow = dsAplyInstList.findFirstRow("INST_NO == '" + untCd + "'").getIndex();
    var untTaskwkSeCd = dsAplyInstList.getValue(fRow, "UNT_TASKWK_SE_CD");
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "ENFSN_NO", enfsnNo);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "CNTER_INST_NO", untCd);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untTaskwkSeCd);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "DEL_YN", "N");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 전문인력 양성교육
 */
function onComBtnGrid10Insert(e){
    var comBtnGrid10 = e.control;
    var dsCnterEnfsnTrnngEdu = app.lookup("dsCnterEnfsnTrnngEdu");
    var row = app.lookup("grd9").getSelectedRowIndex();
    var untCd = app.lookup("rdb8").value;
    var dsAplyInstList = app.lookup("dsAplyInstList");
    var fRow = dsAplyInstList.findFirstRow("INST_NO == '" + untCd + "'").getIndex();
    var untTaskwkSeCd = dsAplyInstList.getValue(fRow, "UNT_TASKWK_SE_CD");
    dsCnterEnfsnTrnngEdu.setValue(row, "ENFSN_NO", enfsnNo);
    dsCnterEnfsnTrnngEdu.setValue(row, "CNTER_INST_NO", untCd);
    dsCnterEnfsnTrnngEdu.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untTaskwkSeCd);
    dsCnterEnfsnTrnngEdu.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnTrnngEdu.setValue(row, "DEL_YN", "N");
}

/*
 * 추가정보 tab visible set
 */

function tabVisible(){
    var unitCd = app.lookup("cmb15").value;
    var orgCd = app.lookup("cmb18").value;
    var findRow = app.lookup("dsOrganization").findFirstRow("INST_NO == '" + orgCd + "'");
    var instTypeSeCd = "";
    if(findRow != null){
        instTypeSeCd = app.lookup("dsOrganization").getValue(findRow.getIndex(), "INST_TYPE_SE_CD");
    }
    
    /* ========== old 로직 ========== */
//    var bVisible = false;
//    if(unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06" || unitCd == "U11"){
//        if(instTypeSeCd == "5" || instTypeSeCd == "8"){
//            bVisible = true;
//        } else {
//            bVisible = false;
//        }
//    } else {
//        bVisible = false;
//    }
//    if(bVisible){
//        app.lookup('tab1').getTabItemByID('5').visible = true;
//        app.lookup('tab1').getTabItemByID('4').visible = false;
//        app.lookup('tab1').getTabItemByID('3').visible = false;
//        app.lookup('tab1').getTabItemByID('2').visible = false;
//    }else{
//        app.lookup('tab1').getTabItemByID('5').visible = false;
//        app.lookup('tab1').getTabItemByID('4').visible = true;
//        app.lookup('tab1').getTabItemByID('3').visible = true;
//        app.lookup('tab1').getTabItemByID('2').visible = true;
//    }
//    //app.lookup("tab1").getTabItemByID("5").visible = bVisible; // 추가정보 텝 visible
    
    /* 2023-02-08 YOO.CHI.HOON 화면TAB 기본 셋팅 변경
     * 추가정보(센터현황) : U02,U03,U04,U05,U06,U11"          
     * 학력정보, 자격정보, 근무이력 : U07,U08,U09,U10 
     */
    if(unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06" || unitCd == "U11"){
        util.Tab.setVisibleTabItem(app, 'tab1', 5, true);
        util.Tab.setVisibleTabItem(app, 'tab1', 4, false);
        util.Tab.setVisibleTabItem(app, 'tab1', 3, false);
        util.Tab.setVisibleTabItem(app, 'tab1', 2, false);
        // 2023.03.24 학교밖인경우만 교육이수 보여줌 윤희성
        if(unitCd == "U03"){
            app.lookup("교육이수").visible = true;
        } else {
            app.lookup("교육이수").visible = false;
        }
        // 2023.03.24 청소년상담복지센터인경우만 전화상담근무일시 보여줌 윤희성
        if(unitCd == "U02"){
            app.lookup("전화상담").visible = true;
        } else {
            app.lookup("전화상담").visible = false;
        }
    } else if(unitCd == "U07" || unitCd == "U08" || unitCd == "U09" || unitCd == "U10"){
        util.Tab.setVisibleTabItem(app, 'tab1', 5, false);
        util.Tab.setVisibleTabItem(app, 'tab1', 4, true);
        util.Tab.setVisibleTabItem(app, 'tab1', 3, true);
        util.Tab.setVisibleTabItem(app, 'tab1', 2, true);
    }else{
        util.Tab.setVisibleTabItem(app, 'tab1', 5, false);
        util.Tab.setVisibleTabItem(app, 'tab1', 4, false);
        util.Tab.setVisibleTabItem(app, 'tab1', 3, false);
        util.Tab.setVisibleTabItem(app, 'tab1', 2, false);        
    }
    
    var rdb8 = app.lookup("rdb8").value;
    if(!ValueUtil.isNull(rdb8)){
        onRdb8SelectionChange();
    }
}


/*
 * "중복 확인" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click4(e){
    var btn2 = e.control;
    
    var ipb1 = app.lookup("ipb25");
    var id = ipb1.value;

    if (id == null || id.trim() == "") {
        util.Msg.alert(app, "아이디를 입력해주세요.");
        return;
    }
    
    var dmCheckId = app.lookup("dmCheckId");
    
    dmCheckId.setValue("id", id);
    
    util.Submit.send(app, "subCheckIdDuplicate", function(pbSuccess) {
        if (pbSuccess) {
            var checkVal = app.lookup("opt2");
            
            if (dmCheckId.getValue("idExists") == 1) {
                checkVal.value = "사용 불가";
            } else if (dmCheckId.getValue("idExists") == 0) {
                checkVal.value = "사용 가능";
            } else {
                checkVal.value = "";
            }
        }
    });
    
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb10Keyup(e){
    var ipb10 = e.control;
    
    if (ipb10.displayText != null && ipb10.displayText.trim() != "") {
        ipb10.value = util.Validator.phoneFormatter(ipb10.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb5Keyup(e){
    var ipb5 = e.control;
    
    if (ipb5.displayText != null && ipb5.displayText.trim() != "") {
        ipb5.value = util.Validator.phoneFormatter(ipb5.displayText, 1);
    }
}

/*
 * "닫기" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    app.close();
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti7ValueChange(e){
    var dti7 = e.control;
    if (!checkDate4()) {
        dti7.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti9ValueChange(e){
    var dti9 = e.control;
    if (!checkDate4()) {
        dti9.value = "";
    }
}

function checkDate4() {
    var dti7 = app.lookup("dti7");
    var dti9 = app.lookup("dti9");
    if (dti7.value != null && dti7.value != "" && dti9.value != null && dti9.value != "") {
        //console.log("dti1", dti1.value);
        //console.log("dti2", dti2.value);
        if (dti7.value > dti9.value) {
            util.Msg.alert(app, "입사일은 퇴사일보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e){
    var dti2 = e.control;
    
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    
    var date = y + "" + (m < 10 ? "0" + m : m) + "" + (d < 10 ? "0" + d : d);
    //console.log("date", date);
    
    if (Number(dti2.value) > Number(date)) {
        util.Msg.alert(app, "생일은 과거 일자여야 합니다.");
        dti2.value = "";
    }
}

/*
 * "회원 탈퇴" 버튼(btn17)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn17Click(e){
    var btn17 = e.control;
    
    util.Msg.confirm(app, "회원탈퇴하시면 청소년안전망시스템을 더 이상 사용할 수 없습니다.\n\r탈퇴하시겠습니까?", null, function(){
        /*확인버튼 콜백*/
        
        util.Submit.send(app, "subWithdrawal", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "탈퇴 처리 되었습니다.", null, function() {
                    util.Submit.send(app, "subUserLogout", function(pbSuccess) {
                        if (pbSuccess) {
                             top.location.reload();
                        }
                    });
                });
            }
        });
        
    }, function(){
         /*취소버튼 콜백*/
    }, "경고", null, true);
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb25Blur(e){
    var ipb25 = e.control;
    
    if (ipb25.readOnly == true || ipb25.value == "") {
        return;
    }
    
    var testStr = ipb25.value.replace(/[0-9]/g, "");
    
    if (!/^[a-z0-9]+$/i.test(ipb25.value)) {
        util.Msg.alert(app, "아이디는 알파벳과 숫자로만 구성됩니다.");
        ipb25.value = "";
        
    } else if (testStr.length == 0) {
        util.Msg.alert(app, "아이디는 알파벳을 포함해야 합니다.");
        ipb25.value = "";
        
    } else if (ipb25.value.length < 6 || ipb25.value.length > 30) {
        util.Msg.alert(app, "아이디 길이는 6자 이상 30자 이하입니다.");
        ipb25.value = "";
    }
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb25ValueChange(e){
    var ipb25 = e.control;
    
    var checkVal = app.lookup("opt2");
    checkVal.value = "";
}

/*
 * "기관명 검색" 버튼(btn21)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn21Click(e){
    var btn21 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationName", "기관명 선택", 435, 560, function(e) {
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            var arrStr = returnValue.split("|");
            
            var instNo = arrStr[0];
            var instNm = arrStr[1];
            
            var dmOrgDetail = app.lookup("dmOrgDetail");
            var orgCode = dmOrgDetail.getValue("INST_NO");
            
            if (orgCode == instNo) {
                
                util.Msg.alert(app, "같은 기관이 상위 기관이 될 수 없습니다.");
                
                dmOrgDetail.setValue("UP_INST_NO", "");
                
                var ipb45 = app.lookup("ipb45");
                ipb45.value = "";
                
            } else {
                dmOrgDetail.setValue("UP_INST_NO", instNo);
                
                var ipb45 = app.lookup("ipb45");
                ipb45.value = instNm;
            }
        }
        
    }, {
        "orgCode": ""
    });
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchinputAddr2Search(e){
    var searchinputAddr2 = e.control;
    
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
            
            var searchinputAddr = app.lookup("searchinputAddr2");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail2");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno2");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            var admCode = returnValue.getValue("ADM_CODE");
            var admCodeSi = admCode.substring(0, 2) + "00000000";
            var admCodeSgg = admCode.substring(0, 5) + "00000";
            
            var dmOrgDetail = app.lookup("dmOrgDetail");
            dmOrgDetail.setValue("CTPV_LINK_PBADMS_RGN_CD", admCodeSi);
            dmOrgDetail.setValue("SGG_LINK_PBADMS_RGN_CD", admCodeSgg);
            dmOrgDetail.setValue("EMD_LINK_PBADMS_RGN_CD", admCode);
            
            var cmb4 = app.lookup("cmb73");
            var cmb4Items = cmb4.getItems();
            for (var i = 0; i < cmb4Items.length; i++) {
                if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
        }
    });
    
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti10ValueChange(e){
    var dti10 = e.control;
    
    if (dti10.value == "") {
        return;
    }
    
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    
    var date = y + "" + (m < 10 ? "0" + m : m) + "" + (d < 10 ? "0" + d : d);
    
    //console.log("date", date);
    //console.log("dti6.value", dti6.value);
    
    if (Number(dti10.value) > Number(date)) {
        
        util.Msg.alert(app, "생일은 과거 일자여야 합니다.");
        
        dti10.value = "";
        
    } else {
        
        var dmMemberInfo = app.lookup("dmMemberInfo");
        
        if (dmMemberInfo.getValue("YNGBGS_PRTCR_SE_CD") == "Y") {
            
            var dmFullFourteen = app.lookup("dmFullFourteen");
            
            //console.log("fullFourteen", dmFullFourteen.getValue("fullFourteen"));
            //console.log("dti6", dti6.value);
            
            if (dti10.value < dmFullFourteen.getValue("fullFourteen")) {  // 만 14세 이상
                util.Control.setVisible(app, false, ["grp59"]);
                util.Control.setVisible(app, true, ["grp53"]);
                dmMemberInfo.setValue("STTY_AGT_NM", "");
                dmMemberInfo.setValue("STTY_AGT_CTTPC_TELNO", "");
                fullFourteen = true;
            } else {  // 만 14세 미만
                util.Control.setVisible(app, false, ["grp53"]);
                util.Control.setVisible(app, true, ["grp59"]);
                dmMemberInfo.setValue("RGN_CD", "");
                dmMemberInfo.setValue("WRD_TELNO", "");
                dmMemberInfo.setValue("MBL_TELNO", "");
                fullFourteen = false;
            }
        }
    }
}

/*
 * "인증번호 받기" 버튼(btn19)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn19Click(e){
    var btn19 = e.control;
    
    var dmMemberInfo = app.lookup("dmMemberInfo");
    var sttyAgtCttpcTelno = dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO");
    
    if (sttyAgtCttpcTelno == null || sttyAgtCttpcTelno == "") {
        util.Msg.alert(app, "보호자 휴대폰 번호를 입력해주시기 바랍니다.");
        return;
    }
    
    if (!util.Validator.isTelMobile(sttyAgtCttpcTelno)) {
        util.Msg.alert(app, "휴대폰 번호 양식을 확인해주시기 바랍니다.");
        return;
    }
    
    var dmAuthSms = app.lookup("dmAuthSms");
    dmAuthSms.setValue("STTY_AGT_CTTPC_TELNO", sttyAgtCttpcTelno);
    
    util.Submit.send(app, "subAuthSms", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "인증번호가 전송되었습니다.");
            var dmResult = app.lookup("dmResult");
            dmResult.setValue("RESULT", "0");
            util.Control.redraw(app, ["ipb39"]);
        }
    });
}

/*
 * "인증번호 확인" 버튼(btn20)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn20Click(e){
    var btn20 = e.control;
    util.Submit.send(app, "subCheckAuthSmsToken", function(pbSuccess) {
        if (pbSuccess) {
            var dmResult = app.lookup("dmResult");
            if (dmResult.getValue("RESULT") == "1") {
                util.Msg.alert(app, "인증에 성공하였습니다.");
            } else {
                util.Msg.alert(app, "인증에 실패하였습니다.");
            }
        }
    });
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb38Keyup(e){
    var ipb38 = e.control;
    if (ipb38.displayText != null && ipb38.displayText.trim() != "") {
        ipb38.value = util.Validator.phoneFormatter(ipb38.displayText, 1);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb37SelectionChange(e){
    //var cmb37 = e.control;
    var cmb12 = app.lookup("cmb37");
    
    var cmb15 = app.lookup("cmb38");
    
    var cmb12Val = cmb12.value;
    
    if (cmb12Val == null || cmb12Val == "" || cmb12Val == "0") {
        cmb15.clearFilter();
    } else {
        cmb15.setFilter("SGG_CD ^= '" + cmb12Val + "'");
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb37Keyup(e){
    var ipb37 = e.control;
    if (ipb37.displayText != null && ipb37.displayText.trim() != "") {
        ipb37.value = util.Validator.phoneFormatter(ipb37.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb50Keyup(e){
    var ipb50 = e.control;
    if (ipb50.displayText != null && ipb50.displayText.trim() != "") {
        ipb50.value = util.Validator.phoneFormatter(ipb50.displayText, 1);
    }
}

/*
 * "삭제" 버튼(btn22)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn22Click(e){
    var btn22 = e.control;
    
    //var dmEnfsnNo = app.lookup("dmEnfsnNo");
    
    //console.log("dmEnfsnNo", dmEnfsnNo.getDatas());
    
    util.Msg.confirm(app, "삭제하시겠습니까?", null, function() {
        
        util.Submit.send(app, "subDeleteWorker", function(pbSuccess) {
            if (pbSuccess) {
                
                var dmMemberInfoCheck = app.lookup("dmMemberInfoCheck");
                
                if (dmMemberInfoCheck != null && dmMemberInfoCheck.getValue("resultStr") != null && dmMemberInfoCheck.getValue("resultStr") != "") {
                    util.Msg.alert(app, dmMemberInfoCheck.getValue("resultStr"));
                    
                } else {
                    util.Msg.alert(app, "삭제되었습니다.");
                }
            }
        });
    }, null, "종사자 삭제 확인");

}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb35SelectionChange(e){
    var cmb35 = e.control;
    
    var domain = "";
    
    var ipb35 = app.lookup("ipb35");
    
    domain = cmb35.value;
    
    var dmMemberInfo = app.lookup("dmMemberInfo");
    var emlAddr = dmMemberInfo.getValue("EML_ADDR");
    
    if (cmb35.value == "0") {
        domain = "";
    }
    
    //var emlId = emlAddr == null ? "" : emlAddr.indexOf("@") > -1 ? emlAddr.substring(0, emlAddr.indexOf("@")) : emlAddr;
    
    //dmWorker.setValue("EML_ADDR_ENCPT", emlId + "@" + domain);
    app.lookup("ipb35").value = domain;
    
    util.Control.redraw(app, ["ipb35"]);
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e, val){
    //var rdb1 = e.control;
    var rdb1 = app.lookup("rdb1");

    // 전용가입은 한국청소년상담복지개발원(02)에만 ERP 사번 입력 표시 - 이지섭
    var vcGrp44 = app.lookup("grp44");
    var vcGrp44Layout = vcGrp44.getLayout();
    if (rdb1.value == '02') {
        vcGrp44Layout.setRowVisible(12, true);
    } else {
        vcGrp44Layout.setRowVisible(12, false);
        app.lookup("dmWorker").setValue("ERP_EMPLA_NO", "");
    }

    var dmListParam1 = app.lookup("dmListParam");
    dmListParam1.setValue("msCrudType", msCrudType);
    
    var instNo = app.lookup("dmWorker").getValue("OGDP_INST_NO");
    
    if (instNo != null && instNo != "") {
        dmListParam1.setValue("instNo", instNo);
    }
    
    var dmPart = app.lookup("dmPart");
    dmPart.setValue("part", rdb1.value);
    var grp60 = app.lookup("grp44");
    
    var dmWorkerDetail = app.lookup("dmWorker");
    
    if (rdb1.value == "05") {
        dmWorkerDetail.setValue("UNT_TASKWK_SE_CD", "U03");  // 교육부인 경우
    } else {
        dmWorkerDetail.setValue("UNT_TASKWK_SE_CD", "U01");
    }
    
    app.lookup("dsGroupAuthrtSeCd").clearFilter();
    
//    app.lookup("cmb3").enabled = true;
    if (rdb1.value == "01") {
        //여성가족부
        if(msCrudType == "CREATE"){
//        console.log("===== 여성가족부/전용가입 =====");
//        console.log(msCrudType);
        //여성가족부
            setDept('1000000948', 'cmb47', 'ipb48');
            dmWorkerDetail.setValue("GROUP_AUTHRT_SE_CD", "140");
            app.lookup("dsGroupAuthrtSeCd").setFilter('CMMNS_CD_VALUE >= 100 && CMMNS_CD_VALUE <= 140');            
            dmWorkerDetail.setValue("OGDP_INST_NO", "1000000948"); 
            dmWorkerDetail.setValue("AUTHRT_SE_CD", "1400000");         
            
            util.Control.setEnable(app, true, ["cmb47", "cmb6"]);    /* "부서", "직위"*/  
            
        }
        if(msCrudType == "UPDATE"){
            setDept(app.lookup("dmWorker").getValue("OGDP_INST_NO"), 'cmb47', 'ipb48');
            app.lookup("dmListParam").setValue("groupAuthrtSeCd", dmWorkerDetail.getValue("GROUP_AUTHRT_SE_CD")); 
        }
        
        grp60.getLayout().setRowVisible(7, false);
        
        util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess){
            app.lookup("grp75").redraw();
        });
                        
    } else if(rdb1.value == "02") {
        
        //중앙관리기관
        if(msCrudType == "CREATE"){
//            console.log("===== 중앙관리기관/전용가입 =====");
//            console.log(msCrudType);
            //중앙관리기관
            setDept('1000000949', 'cmb47', 'ipb48');
            dmWorkerDetail.setValue("GROUP_AUTHRT_SE_CD", "240");
            app.lookup("dsGroupAuthrtSeCd").setFilter('CMMNS_CD_VALUE >= 200 && CMMNS_CD_VALUE <= 240');
            dmWorkerDetail.setValue("OGDP_INST_NO", "1000000949");
            dmWorkerDetail.setValue("AUTHRT_SE_CD", "2400000");
            
            util.Control.setEnable(app, true, ["cmb47", "cmb6"]);    /* "부서", "직위"*/
        }
        if (msCrudType == "UPDATE") {
            console.log("중앙관리기관");
            setDept(app.lookup("dmWorker").getValue("OGDP_INST_NO"), 'cmb47', 'ipb48');
            app.lookup("dmListParam").setValue("groupAuthrtSeCd", dmWorkerDetail.getValue("GROUP_AUTHRT_SE_CD"));
        }
        
        grp60.getLayout().setRowVisible(7, false);
        
        util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess){
            app.lookup("grp75").redraw();
        });
        
    } else {
        // 지자체, 경찰청, 교육부인 경우
        var dsOrgDept = app.lookup("dsOrgDept");
        
        dsOrgDept.clearData();
        
        if (msCrudType == "CREATE") {
            app.lookup('cmb47').value = '';
            app.lookup('ipb48').value = '';
            app.lookup('ipb48').visible = false;
            dmWorkerDetail.setValue("OGDP_DEPT_CD", "");
        }

        grp60.getLayout().setRowVisible(7, true);
        
        var dmListParam = app.lookup("dmListParam");
        dmListParam.setValue("unitTaskWork", "");
        dmListParam.setValue("engCtpvNm", "");
        dmListParam.setValue("orgName", "");
        dmListParam.setValue("rgnCd", "");
        if(rdb1.value == "03"){
            dmListParam.setValue("unitSystem", "U01");
        }else{
            dmListParam.setValue("unitSystem", "");
        }
        
        if(msCrudType == "CREATE"){
            /* 담당업무*/
            if(rdb1.value == "03"){
                dmWorkerDetail.setValue("GROUP_AUTHRT_SE_CD", "340");
                dmWorkerDetail.setValue("AUTHRT_SE_CD", "3400100");
                
                app.lookup("dmListParam").setValue("groupAuthrtSeCd", dmWorkerDetail.getValue("GROUP_AUTHRT_SE_CD"));            
                app.lookup("dsGroupAuthrtSeCd").setFilter('CMMNS_CD_VALUE >= 300 && CMMNS_CD_VALUE <= 340');            
            }else if(rdb1.value == "04"){
                dmWorkerDetail.setValue("GROUP_AUTHRT_SE_CD", "440");
                dmWorkerDetail.setValue("AUTHRT_SE_CD", "4400000");
                
                app.lookup("dmListParam").setValue("groupAuthrtSeCd", dmWorkerDetail.getValue("GROUP_AUTHRT_SE_CD"));
                app.lookup("dsGroupAuthrtSeCd").setFilter('CMMNS_CD_VALUE >= 400 && CMMNS_CD_VALUE <= 440');
            }else if(rdb1.value == "05"){
                dmWorkerDetail.setValue("GROUP_AUTHRT_SE_CD", "540");
                dmWorkerDetail.setValue("AUTHRT_SE_CD", "5400000");
                
                app.lookup("dmListParam").setValue("groupAuthrtSeCd", dmWorkerDetail.getValue("GROUP_AUTHRT_SE_CD"));
                app.lookup("dsGroupAuthrtSeCd").setFilter('CMMNS_CD_VALUE >= 500 && CMMNS_CD_VALUE <= 540');
            }
            util.Control.setEnable(app, true, ["cmb47", "cmb6", "grp46"]);    /* "부서", "직위", "소속기관"*/
        }
        
        if (msCrudType == "UPDATE") {
            setDept(app.lookup("dmWorker").getValue("OGDP_INST_NO"), 'cmb47', 'ipb48');
            app.lookup("dmListParam").setValue("groupAuthrtSeCd", dmWorkerDetail.getValue("GROUP_AUTHRT_SE_CD"));
        }
        
        dmListParam.setValue("part", rdb1.value);
    
        util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
                var dsOrganization = app.lookup("dsOrganization");
                
                dsOrganization.clearFilter();
                
                var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
                var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
                var dsOrgRegion = app.lookup("dsOrgRegion");
                
                dsOrgRegionSido.clear();
                dsOrgRegionSgg.clear();
                
                var rowDatas = dsOrgRegion.getRowDataRanged();
                //console.log("rowDatas.length", rowDatas.length);
                var arrTmp = new Array();
                for (var i = 0; i < rowDatas.length; i++) {
                    if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                        var newRowData = {
                            "CTPV_NM": rowDatas[i]["CTPV_NM"],
                            "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]
                        };
                        //console.log("newRowData", newRowData);
                        dsOrgRegionSido.pushRowData(newRowData);
                        dsOrgRegionSido.commit();
                        arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                    }
                }
                
                var cmb12 = app.lookup("cmb2");
                cmb12.value = "";
                var cmb13 = app.lookup("cmb4");
                cmb13.value = "";
                var cmb14 = app.lookup("cmb5");
                cmb14.value = val == null ? "" : val;
                if (val != null) {
                    var dmWorker = app.lookup("dmWorker");
                    onCmb5SelectionChange(null, dmWorker.getValue("OGDP_DEPT_CD"));
                }
                
                util.Control.redraw(app, ["cmb2", "cmb4", "cmb5", "cmb50"]);
                
                /* 2023-02-16 YOO.CHI.HOON filter 추가 지자체 filter 아래필터외 제거*/
                var instNmCondition = '';
                if(rdb1.value == '03'){
                    instNmCondition = 'INST_NM.indexOf("시청") >= 0 || INST_NM.indexOf("군청") >= 0 || INST_NM.indexOf("구청") >= 0 || INST_NM.indexOf("도청") >= 0';
                    dsOrganization.setFilter(instNmCondition);
                }                
            }
        });
    }
    
    // 직위 코드 단위 시스템
    var unitCode = "U01";
    var dsJbpsSeCd2 = app.lookup("dsJbpsSeCd2");
    dsJbpsSeCd2.clear();
    dsJbpsSeCd2.clearFilter();
    if (rdb1.value == '04' || rdb1.value == '05') {
        //20230128_강화영_경찰청, 교육부는 직위를 직접입력만 가능하게 함
        app.lookup('cmb6').value = '99';
        app.lookup('cmb6').visible = false;
        var ipb29 = app.lookup('ipb47');
        ipb29.readOnly = false;
        ipb29.visible = true;
        ipb29.value = "";
        app.lookup("grp57").getLayout().setColumnVisible(0, false);
        app.lookup("grp57").getLayout().setColumnVisible(1, true);
        
        util.Control.redraw(app, ["cmb2", "ipb29", "grp57"]);        
    } else {
        //app.lookup("cmb6").value = "";
        if(ValueUtil.isNull(app.lookup("dmWorker").getValue("JBPS_SE_CD"))){
            app.lookup("cmb6").value = "";
        }
        app.lookup("cmb6").visible = true;
        app.lookup("ipb47").visible = false;
        app.lookup("ipb47").value = null;
                
        var ipb29 = app.lookup('ipb29');
        ipb29.readOnly = true;
        ipb29.visible = false;
        ipb29.value = "";
        app.lookup('cmb2').value = '';
        app.lookup('cmb2').visible = true;
        
        app.lookup("grp57").getLayout().setColumnVisible(0, true);
        app.lookup("grp57").getLayout().setColumnVisible(1, false);
        util.Control.redraw(app, ["cmb2", "ipb29", "grp57"]);
        
        var dsCommParam = app.lookup("dsCommParam");
        dsCommParam.clear();
        var insertRow = dsCommParam.insertRow(1);
        var newRowData = {
            "CMMNS_ID": "JBPS_SE_CD",
            "UNIT_CODE": unitCode,
            "DS_NAME": "dsJbpsSeCd2"
        };
        insertRow.setRowData(newRowData);
    
        var condition = '';
        util.Submit.send(app, "subSelectCommonCodeUnit", function(pbSuccess) {
            if (pbSuccess) {
                
                if(rdb1.value == '01'){
                    condition = 'CMMNS_CD_VALUE == 16 || CMMNS_CD_VALUE == 17 || CMMNS_CD_VALUE == 99';
                }else if(rdb1.value == '02'){
                    condition = 'CMMNS_CD_VALUE == 16 || CMMNS_CD_VALUE == 17 || CMMNS_CD_VALUE == 36|| CMMNS_CD_VALUE == 37  || CMMNS_CD_VALUE == 99';
                }else if(rdb1.value == '03'){
                    condition = 'CMMNS_CD_VALUE == 16 || CMMNS_CD_VALUE == 17 || CMMNS_CD_VALUE == 18 || CMMNS_CD_VALUE == 37 || CMMNS_CD_VALUE == 99';
                }
                dsJbpsSeCd2.setFilter(condition);
            }
            // 2023-05-17 직위 필수 처리 관련 하여 주석 처리
            // app.lookup("cmb6").selectItemByValue("17"); /* 담당자*/
            util.Control.redraw(app, "grp44");
        });     
    }
}

/*
 * "전용 가입" 아웃풋(opt7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt7Click(e){
    var opt7 = e.control;
    
    app.lookup("grpCont8").visible = false;  // 일반/전용 선택
    app.lookup("grpCont9").visible = true;  // 전용 가입 화면
    app.lookup("tab1").visible = false;  // 일반 가입 화면
    
    var dmWorkerDetail = app.lookup("dmWorker");
    dmWorkerDetail.setValue("PRVUSE_JOIN_SCRIN_YN", "Y");
    
    /* 2023-02-09 YOO.CHI.HOON 버튼클릭시 포커스이동*/
    if(msCrudType == "CREATE"){
        app.lookup("ipb5").focus();
    }    
}

/*
 * "종사자 일반가입" 아웃풋(opt4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt4Click(e){
    var opt4 = e.control;

    app.lookup("grpCont8").visible = false;  // 일반/전용 선택
    app.lookup("grpCont9").visible = false;  // 전용 가입 화면
    app.lookup("tab1").visible = true;  // 일반 가입 화면
    
    var dmWorkerDetail = app.lookup("dmWorker");
    dmWorkerDetail.setValue("PRVUSE_JOIN_SCRIN_YN", "N");
    
    /* 2023-02-19 담당업무 YOO.CHI.HOON*/
    dmWorkerDetail.setValue("GROUP_AUTHRT_SE_CD", "340");
    app.lookup("dsGroupAuthrtSeCd").setFilter('CMMNS_CD_VALUE >= 300 && CMMNS_CD_VALUE <= 340'); 
    app.lookup("cmb1").redraw();    
    
    /* 2023-02-09 YOO.CHI.HOON 버튼클릭시 포커스이동*/
    if(msCrudType == "CREATE"){
        app.lookup("ipb25").focus();
    }
}

/*
 * "비밀번호 변경" 버튼(btn24)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn24Click(e){
    var btn24 = e.control;
    
    var ipb25 = app.lookup("ipb5");
    var userId = ipb25.value;
    if (userId == null || userId == "") {
        util.Msg.alert(app, "아이디를 입력해주시기 바랍니다.");
        return;
    }
    
    if (ipb25.readOnly == false && app.lookup("dmWorker").getValue("ID_DUPLICATE_CHECK") != "사용 가능") {
        util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
        return;
    }
    
    var initValue = {USER_ID : userId, ENFSN_NO_FROM_LIST : enfsnNoFromList, 
                MOBILE_NUM : app.lookup("dmWorker").getValue("MBL_TELNO_ENCPT"), CRUD_TYPE : msCrudType};
    
    var sendApi = "app/itgcms/sysmgmt/05_user/ChangePassword";
    var title = "비밀번호 변경";
    
    if (enfsnNoFromList == "0") {
        sendApi = "app/itgcms/sysmgmt/05_user/ChangePassword3";
        title = "비밀번호 설정";
    }
    
    util.Dialog.open(app, sendApi, title, 640, 360, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
                
        if (dialog.returnValue != null && dialog.returnValue != "") {
            var dmWorker = app.lookup("dmWorker");
            dmWorker.setValue("USER_PSWD", dialog.returnValue);
            app.lookup("ipb5").readOnly = true;
            app.lookup("btn23").enabled = false;
        }
    
    }, initValue);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e){
    var cmb6 = e.control;
    
//    var ipb29 = app.lookup("ipb47");
//    if (cmb6.value == "0") {
//        ipb29.readOnly = false;
//        ipb29.visible = true;
//        ipb29.value = "";
//    } else {
//        ipb29.readOnly = true;
//        ipb29.visible = false;
//        ipb29.value = cmb6.text;
//    }
    
    formRowVisible_fn("grp57", "cmb6", "ipb47");     
    
    if(msCrudType == "UPDATE") {
        if(cmb6.value == '99'){
            util.Control.setFocus(app, "ipb47");
        }
    }    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb47SelectionChange(e){
    var cmb47 = e.control;
    
//    var ipb29 = app.lookup("ipb48");
//    if (cmb47.value == "000") {
//        ipb29.readOnly = false;
//        ipb29.visible = true;
//        ipb29.value = "";
//    } else {
//        ipb29.readOnly = true;
//        ipb29.visible = false;
//        ipb29.value = "";
//    }
    
    formRowVisible_fn("grp63", "cmb47", "ipb48"); 
    
    if(cmb47.value == '000'){
        app.lookup("ipb48").focus();
    }     
}

function onCmb19SelectionChange(e){
    var cmb47 = e.control;
    
//    var ipb29 = app.lookup("ipb3");
//    if (cmb47.value == "000") {
//        ipb29.readOnly = false;
//        ipb29.visible = true;
//        ipb29.value = "";
//    } else {
//        ipb29.readOnly = true;
//        ipb29.visible = false;
//        ipb29.value = "";
//    }
    
    formRowVisible_fn("grp48", "cmb19", "ipb3");    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange2(e){
    var cmb12 = e.control;
    
    var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas", rowDatas);
    var arrTmp = new Array();
    dsOrgRegionSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == cmb12.value && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
                var newRowData = {
                    "SGG_CD": rowDatas[i]["SGG_CD"],
                    "SGG_NM": rowDatas[i]["SGG_NM"]
                };
                //console.log("newRowData", newRowData);
                dsOrgRegionSgg.pushRowData(newRowData);
                dsOrgRegionSgg.commit();
                arrTmp.push(rowDatas[i]["SGG_CD"]);
            }
        }
    }
    
    var cmb13 = app.lookup("cmb4");
    cmb13.value = "";
    var cmb14 = app.lookup("cmb5");
    cmb14.value = "";
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb26.value != null && cmb26.value != "") {
    //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb26.value + "'");
    //}
    //console.log("dsOrgRegionSgg", dsOrgRegionSgg.getRowDataRanged())
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    //dmListParam.setValue("unitSystem", app.lookup("cmb27").value);
    dmListParam.setValue("engCtpvNm", cmb12.value);
    dmListParam.setValue("part", app.lookup("dmPart").getValue("part"));
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    
    util.Control.redraw(app, ["cmb4"]);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    var cmb28 = e.control;
    
    var cmb29 = app.lookup("cmb5");
    cmb29.value = "";
    
    var cmb26 = app.lookup("cmb2");
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb28.value != null && cmb28.value != "") {
    //dsOrganization.setFilter("RGN_CD == '" + cmb28.value + "'");
    //} else if (cmb26.value != null && cmb26.value != "") {
    //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb26.value + "'");
    //}
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    //dmListParam.setValue("unitSystem", app.lookup("cmb27").value);
    
    if (cmb28.value != null && cmb28.value != "") {
        //dsOrganization.setFilter("RGN_CD == '" + cmb17.value + "'");
        
        dmListParam.setValue("rgnCd", cmb28.value);
        dmListParam.setValue("part", app.lookup("dmPart").getValue("part"));
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
        
    } else if (cmb26.value != null && cmb26.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb16.value + "'");
        
        dmListParam.setValue("engCtpvNm", cmb26.value);
        dmListParam.setValue("part", app.lookup("dmPart").getValue("part"));
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e) {
    //var cmb29 = e.control;
    var cmb5 = app.lookup("cmb5");
    //setDept(cmb5.value, 'cmb47', 'ipb48');
}

function setDept(orgCode, deptCmd, deptEtcText){
    
    console.log("setDept();");
    
    // 기관을 선택할 때 해당 부서 목록을 가져온다.
    var dmOrgCode = app.lookup("dmOrg");
    dmOrgCode.setValue("orgCode", orgCode);

    var deptCd   = app.lookup("dmWorker").getValue("OGDP_DEPT_CD");   /* 조회한 부서코드*/
    var deptCdNm = app.lookup("dmWorker").getValue("OGDP_DEPT_NM");   /* 조회한 부서코드*/
    
    var prvuseJoinYn = app.lookup("dmWorker").getValue("PRVUSE_JOIN_SCRIN_YN"); /* 조회한 전용가입엽우*/
    var dsOrgDept = app.lookup("dsOrgDept");
    dsOrgDept.clearData();

    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
        if (pbSuccess) {

            var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
            var newRowData = {
                "INST_NO": dmOrgCode,
                "DEPT_CD": "000",
                "DEPT_NM": "- 기타 (직접입력) -"
            };
            insertRow.setRowData(newRowData);
            if(dsOrgDept.getRowCount() == 1){
                app.lookup(deptCmd).value = '000';
                app.lookup(deptCmd).visible = false;
                app.lookup('grp48').getLayout().setColumnVisible(0, false);
                app.lookup('grp48').getLayout().setColumnVisible(1, true);
                app.lookup('grp63').getLayout().setColumnVisible(0, false);
                app.lookup('grp63').getLayout().setColumnVisible(1, true);
//                app.lookup(deptEtcText).value = '';
                app.lookup(deptEtcText).visible = true; 
            }else{
                
                app.lookup(deptCmd).value = '';
                app.lookup(deptCmd).visible = true;
                app.lookup('grp48').getLayout().setColumnVisible(0, true);
                app.lookup('grp48').getLayout().setColumnVisible(1, false);
                app.lookup('grp63').getLayout().setColumnVisible(0, true);
                app.lookup('grp63').getLayout().setColumnVisible(1, false);
                app.lookup(deptEtcText).value = '';
                app.lookup(deptEtcText).visible = false;    
            }
            
            if(msCrudType == "CREATE"){
                app.lookup("cmb19").enabled = true;
            }
            
            /* 소속부서 셋팅 종사자관리수정(UPDATE) 또는 내정보수정시(myInfoUpdate)*/
            if(msCrudType == "UPDATE"){
//                console.log("=== 소속부서 셋팅 ===");
                util.DataMap.setValue(app, "dmWorker", "OGDP_DEPT_CD", deptCd);
                util.DataMap.setValue(app, "dmWorker", "OGDP_DEPT_NM", deptCdNm);
                
                if(prvuseJoinYn == 'N'){
                    /* 종사자*/
                    formRowVisible_fn("grp48", "cmb19", "ipb3");
                }                
                if(prvuseJoinYn == 'Y'){
                    /* 기관*/
                    formRowVisible_fn("grp63", "cmb47", "ipb48");
                }
            }
            
            util.Control.redraw(app, ['grp48', 'grp63']);
        }
    });
}

/*
 * "중복 확인" 버튼(btn23)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn23Click(e){
    var btn23 = e.control;
    
    var ipb1 = app.lookup("ipb5");
    var id = ipb1.value;

    if (id == null || id.trim() == "") {
        util.Msg.alert(app, "아이디를 입력해주세요.");
        return;
    }
    
    var dmCheckId = app.lookup("dmCheckId");
    
    dmCheckId.setValue("id", id);
    
    util.Submit.send(app, "subCheckIdDuplicate", function(pbSuccess) {
        if (pbSuccess) {
            var checkVal = app.lookup("checkVal2");
            
            if (dmCheckId.getValue("idExists") == 1) {
                checkVal.value = "사용 불가";
            } else if (dmCheckId.getValue("idExists") == 0) {
                checkVal.value = "사용 가능";
            } else {
                checkVal.value = "";
            }
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb48SelectionChange(e){
    var cmb48 = e.control;
    
    formRowVisible_fn("grp52", "cmb48", "ipb4");    
    
    if(msCrudType == "UPDATE") {
        if(cmb48.value == '99'){
            util.Control.setFocus(app, "ipb47");
        }
    }     
}

/*
 * 데이터맵에서 before-update 이벤트 발생 시 호출.
 * 데이터가 수정되기 전에 발생하는 이벤트. 발생 메소드 : setValue
 */
function onDmCnterEnfsnInfoBeforeUpdate(e){
    var dmCnterEnfsnInfo = e.control;
    //console.log("!!! ", dmCnterEnfsnInfo.getDatas());
}


function readonlySet(){
    if(pType == "READ"){
        app.lookup("grpData").readOnly = true;
        app.lookup("btn6").visible = false;
        app.lookup("grp7").getLayout().setRowVisible(1, false); // 비밀번호 변경 row 숨김
    }
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
        
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, ["btn6"], ["btn24", "btn5"], ["btn22"], []);
    
}

/*
 * "권한취소" 버튼(btn25)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn25Click(e){
    var btn25 = e.control;
    
    var vsMessage = "해당 종사자의 권한이 초기화 됩니다.\n\r초기화하시겠습니까?";
    
    util.Msg.confirm(app, vsMessage, null, function(){
        /*확인버튼 콜백*/
        var psUserId = util.DataMap.getValue(app, "dmWorker", "USER_ID");
        if (ValueUtil.isNull(psUserId)) {
            var initValue = app.getHostProperty("initValue");
            psUserId = initValue["USER_ID"];
            if (ValueUtil.isNull(psUserId)) {
                alert("종사자의 사용자아이디 정보가 없습니다!");
                return;
            }   
        }
        
        util.DataMap.setValue(app, "dmAuthrtReset", "USER_ID", psUserId);
        util.Submit.send(app, "subAuthrtReset", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "권한이 초기화 처리 되었습니다.", null, function() {
                    app.close();
                });
            }
        });
        
    }, function(){
         /*취소버튼 콜백*/
    }, "경고", null, true);
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid6BeforeInsert(e){
    var comBtnGrid6 = e.control;
    if(ValueUtil.isNull(app.lookup("rdb8").value)){
        util.Msg.alert(app, "기관명을 선택하세요.");
        e.preventDefault();
    }
}
