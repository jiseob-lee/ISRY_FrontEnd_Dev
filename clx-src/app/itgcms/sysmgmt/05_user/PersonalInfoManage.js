/************************************************
 * @파일명 : PersonalInfoManage.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 14. 오전 10:31:36
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//=================================================================================     

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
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

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 해당 Item ID로 탭 아이템을 선택합니다.
 * @param {Number} pnTabItemId 
 */
function selectTabItem(pnTabItemId) {
    
    var vcTabCont = app.lookup("tabContents");
    var voUpdItem = vcTabCont.getTabItemByID(pnTabItemId);
    
    if (ValueUtil.isNull(voUpdItem)) return;
    
    // 선택된 탭에 따라 플로팅 시킬 버튼 그룹을 변경한다.
    if (pnTabItemId == 1) {
        // 상세정보 버튼 그룹       
        //app.lookup("appheader").floatBoxIds = "grpDtlFltBtns";
        util.Control.setVisible(app, false, ["grpUpdBtns"]);
        util.Control.setVisible(app, true, ["grpDtlBtns"]);
    } else {
        // 수정 버튼 그룹       
        //app.lookup("appheader").floatBoxIds = "grpUpdFltBtns";
        util.Control.setVisible(app, false, ["grpDtlBtns"]);
        util.Control.setVisible(app, true, ["grpUpdBtns"]);
    }
    
    vcTabCont.setSelectedTabItem(voUpdItem);    
}

//=================================================================================
// [Control Event Function]
//=================================================================================


///*
// * 루트 컨테이너에서 load 이벤트 발생 시 호출.
// * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
// */
//function onBodyLoad(/* cpr.events.CEvent */ e){
//    
//    util.Submit.send(app, "subOnload", function(pbSuccess) {
//        if (pbSuccess) {
//            util.Control.redraw(app, ["rdb1", "rdb2", "rdb3", "rdb4"]);
//        }
//    });
//    
//    selectTabItem(1);
//    
//    var voInitValue = app.getHostProperty("initValue");
//    
//    if (voInitValue) {
//        
//        /*
//         * 전달받은 initValue를 처리합니다.
//         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
//         */
//        var paCtlId = "";
//        util.Control.redraw(app, paCtlId);
//    }
//    
//}



/*
 * "수정" 버튼(btnNew2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnNew2Click(/* cpr.events.CMouseEvent */ e){
        
    selectTabItem(2);
}


/*
 * "취소" 버튼(btnRestore7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestore7Click(/* cpr.events.CMouseEvent */ e){
    
    selectTabItem(1);
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    selectTabItem(2);
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    selectTabItem(1);
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddrClick(e){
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
            
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            // 지역 구분 코드
            var cmb6 = app.lookup("cmb6");
            var cmb6Items = cmb6.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            //console.log("tmpArr[4]", "'" + tmpArr[4] + "'");
            //console.log("'" + (tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() + "'");
            for (var i=0; i < cmb6Items.length; i++) {
                if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb6Items[i].label.trim()) {
                    cmb6.value = cmb6Items[i].value;
                    break;
                }
            }
        }
    });
    
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick2(e){
    var btnDtlSave = e.control;

    var dmPersonalInfo = app.lookup("dmPersonalInfo");
    
    //var ipb51 = app.lookup("ipb51");
    //var ipb54 = app.lookup("ipb54");
    
    //if (ipb51.value != null && ipb51.value != "" && ipb54.value != null && ipb54.value != "") {
        //dmPersonalInfo.setValue("EML_ADDR", ipb51.value + "@" + ipb54.value);
    //}
    
    if (dmPersonalInfo.getValue("FLNM") == null || dmPersonalInfo.getValue("FLNM") == "") {
        util.Msg.alert(app, "성명을 입력해주시기 바랍니다.");
        return;
    }
    
    if (!ValueUtil.isNull(dmPersonalInfo.getValue("RRNO"))) {
        //alert(dmPersonalInfo.getValue("RRNO"));
        //alert(util.Validator.checkRRNO(dmPersonalInfo.getValue("RRNO")));
        if (!util.Validator.checkRRNO(dmPersonalInfo.getValue("RRNO"))) {
            util.Msg.alert(app, "주민등록번호가 유효하지 않습니다.");
            return;
        }
    }
    
    if (dmPersonalInfo.getValue("BRTH_YMD") == null || dmPersonalInfo.getValue("BRTH_YMD") == "") {
        util.Msg.alert(app, "생년월일을 입력해주시기 바랍니다.");
        return;
    }
    
    if (dmPersonalInfo.getValue("SXDC_SE_CD") == null || dmPersonalInfo.getValue("SXDC_SE_CD") == "") {
        util.Msg.alert(app, "성별을 입력해주시기 바랍니다.");
        return;
    }
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.alert(app, "저장되었습니다.", null, function(){
                 
                util.Submit.send(app, "subView", function(pbSuccess) {
                    if (pbSuccess) {
                        
                        var dsList = app.lookup("dsList");
                        var dmPersonalInfo = app.lookup("dmPersonalInfo");
                        dmPersonalInfo.build(dsList.getRowData(0));
                        
                        selectTabItem(1);
                    }
                });
                
             });
        }
    });
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e){
    var btnDtlClose = e.control;
    app.close();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad2(e){
    
    util.Submit.send(app, "subOnloadPersonal", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmUserInfo = app.lookup("dmUserInfo");
            
            if (dmUserInfo.getValue("PERSONAL_INFO_RIGHTS") == "1") {
                
                util.Submit.send(app, "subOnload", function(pbSuccess) {
                    if (pbSuccess) {
                        
                        util.Control.redraw(app, ["grpUpdContents", "rdb1", "rdb2", "rdb3", "rdb4"]);
                        
                        selectTabItem(1);
                    }
                });
            
            } else {
                
                var initValue = "";
                
                util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberInfoModifyPassword", "비밀번호 재확인" , 800, 360, function(/*cpr.events.CUIEvent*/ e) {
                    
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
                        if (returnValue == "1") {
                            //alert("성공");
                            
                            var dmSearch = app.lookup("dmSearch");
                            dmSearch.clear();
                            
                            util.Submit.send(app, "subOnload", function(pbSuccess) {
                                if (pbSuccess) {
                                    
                                    util.Control.redraw(app, ["grpUpdContents", "rdb1", "rdb2", "rdb3", "rdb4"]);
                                    
                                    selectTabItem(1);
                                }
                            });
                
                        }
                        //personalInfoRights
                    }
                           
                }, initValue);
                
            }
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    dmSearch.reset();
    
    util.Control.redraw(app, ["grpSearchContents"]);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    if (ValueUtil.isNull(dmSearch.getValue("RRNO_ENCPT")) &&
        ValueUtil.isNull(dmSearch.getValue("MBL_TELNO_ENCPT")) &&
        ValueUtil.isNull(dmSearch.getValue("EML_ADDR_ENCPT")) &&
        ValueUtil.isNull(dmSearch.getValue("MSNGR_ID_ENCPT")) &&
        ValueUtil.isNull(dmSearch.getValue("USER_ID")) &&
        ValueUtil.isNull(dmSearch.getValue("FLNM_ENCPT"))
    ) {
        util.Msg.alert(app, "검색 값을 입력해주시기 바랍니다.");
        return;
    }
    
    dmSearch.setValue("INDV_IDNTFC_NO", "");
    
    util.Submit.send(app, "subView", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsList = app.lookup("dsList");
            
            if (dsList == null || dsList.getRowCount() == 0) {
                
                util.Msg.alert(app, "조회된 내역이 없습니다.");
                
            } else {
                
                if (dsList.getRowCount() > 1) {
                    
                    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/SelectPersonalInfo", "사용자 선택", 1040, 360, function(e) {
                        
                        var dialog = e.control;
                        
                        if (dialog.returnValue != null && dialog.returnValue != "") {
                            
                            var dmPersonalInfo = app.lookup("dmPersonalInfo");
                            dmPersonalInfo.build(dialog.returnValue);
                            
                            console.log("dmPersonalInfo", dmPersonalInfo.getDatas());
                            
                            var dmSearch = app.lookup("dmSearch");
                            dmSearch.setValue("INDV_IDNTFC_NO", dmPersonalInfo.getValue("INDV_IDNTFC_NO"));
                            
                            //var ipb51 = app.lookup("ipb51");
                            //if (dmPersonalInfo.getValue("EML_ADDR") != null && dmPersonalInfo.getValue("EML_ADDR") != "") {
                                //if (dmPersonalInfo.getValue("EML_ADDR").indexOf("@") > -1) {
                                    //ipb51.value = dmPersonalInfo.getValue("EML_ADDR").substring(0, dmPersonalInfo.getValue("EML_ADDR").indexOf("@"));
                                //}
                            //} else {
                                //ipb51.value = "";
                            //}
                            
                            //var ipb54 = app.lookup("ipb54");
                            //if (dmPersonalInfo.getValue("EML_ADDR") != null && dmPersonalInfo.getValue("EML_ADDR") != "") {
                                //if (dmPersonalInfo.getValue("EML_ADDR").indexOf("@") > -1) {
                                    //ipb54.value = dmPersonalInfo.getValue("EML_ADDR").substring(dmPersonalInfo.getValue("EML_ADDR").indexOf("@") + 1);
                                //}
                            //} else {
                                //ipb54.value = "";
                            //}
                            
                            util.Control.redraw(app, ["grpDtlContents", "grpUpdContents"]);
                        }
                        
                    }, {"dsList" : dsList});
                    
                } else {
                    var dmPersonalInfo = app.lookup("dmPersonalInfo");
                    dmPersonalInfo.build(dsList.getRowData(0));
                    
                    //console.log("dsList", dsList.getRowData(0));
                    console.log("dmPersonalInfo", dmPersonalInfo.getDatas());
                    
                    var dmSearch = app.lookup("dmSearch");
                    dmSearch.setValue("INDV_IDNTFC_NO", dmPersonalInfo.getValue("INDV_IDNTFC_NO"));
                    
                    //var ipb51 = app.lookup("ipb51");
                    //if (dmPersonalInfo.getValue("EML_ADDR") != null && dmPersonalInfo.getValue("EML_ADDR") != "") {
                        //if (dmPersonalInfo.getValue("EML_ADDR").indexOf("@") > -1) {
                            //ipb51.value = dmPersonalInfo.getValue("EML_ADDR").substring(0, dmPersonalInfo.getValue("EML_ADDR").indexOf("@"));
                        //}
                    //} else {
                        //ipb51.value = "";
                    //}
                    
                    //var ipb54 = app.lookup("ipb54");
                    //if (dmPersonalInfo.getValue("EML_ADDR") != null && dmPersonalInfo.getValue("EML_ADDR") != "") {
                        //if (dmPersonalInfo.getValue("EML_ADDR").indexOf("@") > -1) {
                            //ipb54.value = dmPersonalInfo.getValue("EML_ADDR").substring(dmPersonalInfo.getValue("EML_ADDR").indexOf("@") + 1);
                        //}
                    //} else {
                        //ipb54.value = "";
                    //}
                    
                    util.Control.redraw(app, ["grpDtlContents", "grpUpdContents"]);
                }
            }
        }
    });
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb3Keyup(e){
    var ipb3 = e.control;
    
    if (ipb3.displayText != null && ipb3.displayText.trim() != "") {
        ipb3.value = util.Validator.phoneFormatter(ipb3.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb4Keyup(e){
    var ipb4 = e.control;
    
    if (ipb4.displayText != null && ipb4.displayText.trim() != "") {
        ipb4.value = util.Validator.phoneFormatter(ipb4.displayText, 1);
    }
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
 * "삭제" 버튼(btnDtlSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSave2Click(e){
    var btnDtlSave2 = e.control;
    
    util.Msg.confirm(app, "삭제하시겠습니까?", null, function() {
        
        util.Submit.send(app, "subDeletePersonalInfo", function(pbSuccess) {
            if (pbSuccess) {
                
                var dmResult = app.lookup("dmResult");
                
                util.Msg.alert(app, dmResult.getValue("RESULT"));
                
                if (dmResult.getValue("RESULT") == "삭제되었습니다.") {
                    var dmPersonalInfo = app.lookup("dmPersonalInfo");
                    dmPersonalInfo.setValue("DEL_YN", "Y");
                }
            }
        });
    }, null, "개인정보 삭제 확인");
    
}
