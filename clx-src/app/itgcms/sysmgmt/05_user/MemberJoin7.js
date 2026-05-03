/************************************************
 * @파일명 : MemberJoin4.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 3. 29. 오전 9:50:59
 * @수정로그 : 
 * [2022-01-13, YouMinsang] UI 디자인 변경 및 불필요 스크립트 제거 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

var atfino = "";

var test1 = false;
var test2 = false;

var request_url = ""; // 휴대폰 본인인증
var birthday = "";
var gender = "";
var name = "";
var telnum = "";

var isInternet = false;

var contextPath = "";
var moContMap = {
    "개인정보동의": {
        "tabId": 1,
        "grpId": "cont1",
        "label": "개인정보동의"
    },
    "회원유형선택": {
        "tabId": 2,
        "grpId": "cont2",
        "label": "회원유형선택"
    },
    "휴대폰/간편인증": {
        "tabId": 3,
        "grpId": "cont3",
        "label": "휴대폰/간편인증"
    },
    "공동인증서인증": {
        "tabId": 4,
        "grpId": "cont4",
        "label": "공동인증서인증"
    },
    "종사자": {
        "tabId": 5,
        "grpId": "cont51",
        "label": "종사자"
    },
    "기관": {
        "tabId": 6,
        "grpId": "cont52",
        "label": "기관"
    },
    "가입완료": {
        "tabId": 7,
        "grpId": "cont6",
        "label": "가입완료"
    },
    "가입 구분 선택": {
        "tabId": 8,
        "grpId": "cont6",
        "label": "가입 구분 선택"
    },
    "전용 가입": {
        "tabId": 9,
        "grpId": "cont6",
        "label": "회원 정보 입력"
    }
}

var mbIsClose = false;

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
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    
    // 서버 값 확인, 인터넷 망인지 행정 망인지 확인
    var server = cpr.core.Platform.INSTANCE.getParameter("SERVER");
    
    if (server == "rybwas11" || server == "rybwas21") {
        isInternet = true;
    } else {
        isInternet = false;
    }
    
    util.Submit.send(app, "subInit", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmContextPath = app.lookup("dmContextPath");
            contextPath = dmContextPath.getValue("contextPath");
            
            //cpr.core.ResourceLoader.loadScript(contextPath + "/resource/KDepense7/js/kos-ng.js")
            //.then(function(input){
            //cpr.core.ResourceLoader.loadScript(contextPath + "/resource/KDepense7/js/kos-ng.config.js")
            //.then(function(input){   
            //cpr.core.ResourceLoader.loadScript(contextPath + "/js/egovframework/jquery-3.5.1.min.js")
            //.then(function(input){
            cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/json2.js")
                .then(function(input) {
                    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx.js")
                        .then(function(input) {
                            cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_exproto.js")
                                .then(function(input) {
                                    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_install.js")
                                        .then(function(input) {
                                            cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_daemon.js")
                                                .then(function(input) {
                                                    cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/jquery-ui.min.js")
                                                        .then(function(input) {
                                                            cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/jquery.blockUI.js")
                                                                .then(function(input) {
                                                                    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/nxweb_config.js")
                                                                        .then(function(input) {
                                                                            cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/TouchEnNxWeb_Interface.js")
                                                                                .then(function(input) {
                                                                                    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/TouchEnNxWeb.js")
                                                                                        .then(function(input) {
                                                                                            cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/ML_Config.js")
                                                                                                .then(function(input) {
                                                                                                    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_loader.js")
                                                                                                        .then(function(input) {
                                                                                                            //start();
                                                                                                            
                                                                                                            if (isInternet) {
                                                                                                                cpr.core.ResourceLoader.loadScript("https://cert.ez-iok.com/stdauth/ds_auth_ptb/asset/js/ptb_ezauth_proc.js")
                                                                                                                    .then(function(input) {
                                                                                                                        cpr.core.ResourceLoader.loadScript(contextPath + "/js/printResult.js")
                                                                                                                            .then(function(input) {});
                                                                                                                    });
                                                                                                            }
                                                                                                            
                                                                                                        });
                                                                                                });
                                                                                        });
                                                                                });
                                                                        });
                                                                });
                                                        });
                                                });
                                        });
                                });
                        });
                });
            //});
            //});
            //});
            
        }
    });
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var div1 = $('section.join-pop').closest('div');
    div1.css("display", "inline-block");
    
    var div2 = div1.parent();
    div2.css("display", "inline-block");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 이메일 도메인 데이터셋 적용
            app.lookup("cmnemailaddr1").dsDomain = app.lookup("dsEmailDomains");
            app.lookup("cmnemailaddr2").dsDomain = app.lookup("dsEmailDomains");
            app.lookup("cmnemailaddr3").dsDomain = app.lookup("dsEmailDomains");
            
            // 자바 컨트롤러에서 파라미터 받아옴.
            request_url = cpr.core.Platform.INSTANCE.getParameter("request_url");
            
            var dmFullFourteen = app.lookup("dmFullFourteen");
            
            var dsAddrAreaSido = app.lookup("dsAddrAreaSido");
            var dsAddrAreaSgg = app.lookup("dsAddrAreaSgg");
            var dsAddrArea = app.lookup("dsAddrArea");
            
            dsAddrAreaSido.clear();
            dsAddrAreaSgg.clear();
            
            var rowDatas = dsAddrArea.getRowDataRanged();
            
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {
                        "CTPV_NM": rowDatas[i]["CTPV_NM"],
                        "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]
                    };
                    
                    dsAddrAreaSido.pushRowData(newRowData);
                    dsAddrAreaSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
            
            app.lookup("cmb4").value = "0"; // 기관 - 기관 유형
            app.lookup("cmb7").value = "0"; // 기관 - 서비스 내용
            app.lookup("cmb8").value = "0"; // 기관 - 주요시행기관
            
            app.lookup("cmb1").value = "0"; // 종사자 - 역할 구분            
            
            app.lookup("cmb27").value = "0"; // 단위 시스템
            app.lookup("cmb26").value = ""; // 시도
            app.lookup("cmb28").value = ""; // 시군구
            
            app.lookup("cmb5").value = "0"; // 시도
            app.lookup("cmb7").value = "0"; // 시군구
            app.lookup("cmb5").enabled = false; // 시도
            app.lookup("cmb7").enabled = false; // 시군구
            
            var dmOrgDetail = app.lookup("dmOrgDetail");
            var comboBox_1 = app.lookup("cmb6");
            
            var dsAddrArea = app.lookup("dsAddrArea");
            var arr = dsAddrArea.getRowDataRanged();
            
            for (var i = 0; i < arr.length; i++) {
                
                comboBox_1.addItem(new cpr.controls.Item(
                    (arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" && arr[i]["SGG_NM"] != "*" ? " - " : "") + (arr[i]["SGG_NM"] == "*" ? "" : arr[i]["SGG_NM"])).trim(), arr[i]["SGG_CD"]
                ));
            }
            
            if (dmOrgDetail != null && dmOrgDetail.getValue("RGN_CD") != null && dmOrgDetail.getValue("RGN_CD") != "") {
                comboBox_1.value = dmOrgDetail.getValue("RGN_CD");
            }
            
            util.Control.redraw(app, "rdb7");
            
            var dmProfile = app.lookup("dmProfile");
            var profile = dmProfile.getValue("PROFILE");
            
            //var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
            //cmnsinglefileupload1.setAppProperty("atfino", atfino);
            //cmnsinglefileupload1.setAppProperty("atcmflClNm", "서명사진");
            
            util.Control.redraw(app, ["cmb27", "rdb8", "rdb15", "rdb2"]);
            
            dmOrgDetail.setValue("CNTER_PRECON_WRT_YN", "N");
            
            var ipb83 = app.lookup("ipb83"); // 깃플챗 아이디
            ipb83.value = "";
            ipb83.readOnly = true;
        }
    });
    
    var cmnStepProgress = app.lookup("cmnStepProgress");
    cmnStepProgress.step = 1;
    
    // 초기화면 개인정보수집동의    
    util.Control.setVisible(app, false, ["btnSave", "btnLogin"]);
    
    var dmWorkerDetail = app.lookup("dmWorkerDetail");
    dmWorkerDetail.setValue("USER_ID", "");
    dmWorkerDetail.setValue("USER_PSWD", "");
    dmWorkerDetail.setValue("USER_PSWD2", "");
}

/*
 * "종사자" 아웃풋(opt3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt3Click(e) {
    var opt3 = e.control;
    selectType("worker");
}

/*
 * "기관" 아웃풋(opt5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt5Click(e) {
    var opt5 = e.control;
    selectType("institute");
}

function selectType(type) {
    
    var dmType = app.lookup("dmType");
    dmType.setValue("type", type);
    
    var cmnStepProgress = app.lookup("cmnStepProgress");
    cmnStepProgress.step = 2;
    
    util.Control.setVisible(app, false, ["btnSave", "btnLogin"]);
    util.Control.setVisible(app, true, ["btnAgree"]);
}

/*
 * "동의" 버튼(btnAgree)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAgreeClick(e) {
    var btnAgree = e.control;
    var rdb2 = $("#F").is(':checked') ? "Y" : $("#G").is(':checked') ? "N" : "";
    var rdb15 = $("#H").is(':checked') ? "Y" : $("#I").is(':checked') ? "N" : "";
    var rdb8 = $("#J").is(':checked') ? "Y" : $("#K").is(':checked') ? "N" : "";
    
    var dmReconsent = app.lookup("dmReconsent");
    dmReconsent.setValue("PRVC_CLCT_UTZTN_WRTCNS_ESNTL_INFO_CLCT_UTZTN_AGRE_YN", rdb2);
    dmReconsent.setValue("PRVC_CLCT_UTZTN_WRTCNS_CHC_INFO_CLCT_UTZTN_AGRE_YN", rdb15);
    dmReconsent.setValue("SCURTY_WROA_AGRE_YN", rdb8);
    
    if (rdb2 != "Y") {

        util.Msg.alert(app, "개인정보 수집·이용 내역에 동의해 주시기 바랍니다.", null, function(){
            $("#F").focus();
        });

        //util.Msg.alert(app, "개인정보 수집·이용 내역에 동의해 주시기 바랍니다.");
        //$("#F").focus();
        
    } else if (rdb15 != "Y") {
        
        util.Msg.alert(app, "개인정보 제3자 제공내역에 동의해주시기 바랍니다.", null, function(){
            $("#H").focus();
        });

        //util.Msg.alert(app, "개인정보 제3자 제공내역에 동의해주시기 바랍니다.");
        //$("#H").focus();
        
    } else if (rdb8 != "Y") {
        
        util.Msg.alert(app, "개인정보보호 및  정보보호 서약에 동의해주시기 바랍니다.", null, function(){
            $("#J").focus();
        });

        //util.Msg.alert(app, "개인정보보호 및  정보보호 서약에 동의해주시기 바랍니다.");
        //$("#J").focus();
        
    } else {
        
        var dmType = app.lookup("dmType");
        
        // 종사자로 고정
        dmType.setValue("type", "worker");
        
        var cmnStepProgress = app.lookup("cmnStepProgress");
        cmnStepProgress.step = 2;
        
        if (dmType.getValue("type") == "worker") {
            
            if (isInternet) {
                // 인터넷망 (휴대폰, 간편)
                util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["휴대폰/간편인증"]["tabId"]);
            } else {
                // 행정망 (공동인증서)
                util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["공동인증서인증"]["tabId"]);
            }
            
        } else if (dmType.getValue("type") == "institute") {
            
            util.Submit.send(app, "subMaxInstCd", function(pbSuccess) {
                if (pbSuccess) {
                    
                    var dmMaxInstCd = app.lookup("dmMaxInstCd");
                    var orgCode = dmMaxInstCd.getValue("MAX_INST_CD");
                    
                    var dmOrgDetail = app.lookup("dmOrgDetail");
                    dmOrgDetail.setValue("INST_NO", orgCode);
                    
                    var dmOrgCode = app.lookup("dmOrgCode");
                    dmOrgCode.setValue("orgCode", orgCode);
                    
                    util.Control.setVisible(app, true, "btnSave");
                }
            });
            
        } else if (dmType.getValue("type") == "teenager") {
            util.Control.setVisible(app, true, "btnSave");
            
        } else if (dmType.getValue("type") == "schoolparent") {
            util.Control.setVisible(app, true, "btnSave");
        }
    }
}

function testf1() {
    //var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    //var atfino1 = cmnsinglefileupload1.getAppProperty("atfino");
    //if (atfino1 != null && atfino1 != "") {
        //atfino = atfino1;
        //var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
        //cmnsinglefileupload2.setAppProperty("atfino", atfino);
    //}
    
    //if (test1 && test2) {
    saveWorker();
    //}
}

/*
 * "정보저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    
    var btnSave = e.control;
        
    var dmType = app.lookup("dmType");
    
    if (dmType.getValue("type") == "worker") {
        
        //var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
        //cmnsinglefileupload1.setAppProperty("atcmflClNm", "서명사진");
        //cmnsinglefileupload1.callAppMethod("send", testf1);
        testf1();
        
    } else if (dmType.getValue("type") == "institute") {
        var validationChk = moreInfoChk();
        if (validationChk == "") {
            util.Submit.send(app, "subInstituteSave", function(pbSuccess) {
                if (pbSuccess) {
                    
                    var dmMemberInfoCheck = app.lookup("dmMemberInfoCheck");
                    
                    if (dmMemberInfoCheck.getValue("resultStr") != null && dmMemberInfoCheck.getValue("resultStr") != "") {
                        util.Msg.alert(app, dmMemberInfoCheck.getValue("resultStr"));
                        
                    } else {
                        
                        util.Msg.alert(app, "회원 가입이 신청되었습니다.", null, function() {
                            
                            var cmnStepProgress = app.lookup("cmnStepProgress");
                            cmnStepProgress.step = 5;
                            
                            util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["가입완료"]["tabId"]);
                            
                            util.Control.setVisible(app, false, ["btnSave", "btnAgree"]);
                            util.Control.setVisible(app, true, ["btnLogin"]);
                            
                            if (document.querySelector(".cl-scrollbar") != null) {
                                document.querySelector(".cl-scrollbar").scrollTop = 0;
                            }
                        });
                        
                    }
                }
            });
        } else {
            validationChk = validationChk + "를(을) \n선택(입력)하세요."
            util.Msg.alert(app, validationChk);
        }
    }
}

function moreInfoChk() {
    var valChk = "";
    var val = app.lookup("cmb32").value;
    var oInstType = app.lookup("cmb4").value;
    if (app.lookup("rdb28").value == "N") { // 센터현황작성 안함
        return valChk;
    }
    if ((oInstType == "5" || oInstType == "8") && !!val) { // 5:시도수행기관 8:시군구수행기관
        if (val == "U02" || val == "U03" || val == "U04" || val == "U05" || val == "U06") {
            if (app.lookup("cmb24") == "01") { // 지자체
                if (app.lookup("ipb60").value == "") {
                    valChk = "설치 및 위탁정보 > 설치기관명";
                    return valChk;
                }
                if (app.lookup("dti12").value == "") {
                    valChk = "설치 및 위탁정보 > 설치일자";
                    return valChk;
                }
                
                var cmbVal = app.lookup("cmb33").value;
                if (cmbVal == "") {
                    valChk = "설치 및 위탁정보 > 운영방법";
                    return valChk;
                }
                if (cmbVal == "04") { // 민간위탁
                    if (app.lookup("cmb34").value == "") {
                        valChk = "설치 및 위탁정보 > 운영방법2";
                        return valChk;
                    }
                }
                if (cmbVal == "02" || cmbVal == "03" || cmbVal == "04") {
                    if (app.lookup("ipb61").value == "") {
                        valChk = "설치 및 위탁정보 > 위탁기관명";
                        return valChk;
                    }
                    if (app.lookup("dti14").value == "") {
                        valChk = "설치 및 위탁정보 > 위탁일자";
                        return valChk;
                    }
                }
            }
            if (val == "U03") { // 학교밖청소년지원센터
                if (app.lookup("rdb18").value == "") {
                    valChk = "추가기본정보 > 학교밖 청소년 지원에 관한 조례제정 여부";
                    return valChk;
                } else {
                    if (app.lookup("rdb18").value == "Y") {
                        if (app.lookup("dti11").value == "") {
                            valChk = "추가기본정보 > 조례시행일자";
                            return valChk;
                        }
                    }
                }
                if (app.lookup("cmb24") == "03") { // 지정
                    if (app.lookup("ipb63").value == "") {
                        valChk = "설치 및 위탁정보 > 지정받은기관명";
                        return valChk;
                    }
                    if (app.lookup("dti18").value == "") {
                        valChk = "설치 및 위탁정보 > 최초지정일자";
                        return valChk;
                    }
                    if (app.lookup("cmb36").value == "") {
                        valChk = "설치 및 위탁정보 > 지정방법";
                        return valChk;
                    }
                }
                
            }
            if (val == "U04" || val == "U05") { // 청소년쉼터, 자립지원관
                if (app.lookup("cmb9").value == "") {
                    valChk = "설치 및 위탁정보 > 시설유형";
                    return valChk;
                }
            }
            if (val == "U04" || val == "U05" || val == "U06") { // 청소년쉼터, 자립지원관, 회복지원시설
                if (app.lookup("cmb24").value == "02") { // 민간(신고)
                    if (app.lookup("ipb62").value == "") {
                        valChk = "설치 및 위탁정보 > 설치기관명";
                        return valChk;
                    }
                    if (app.lookup("dti16").value == "") {
                        valChk = "설치 및 위탁정보 > 설치일자";
                        return valChk;
                    }
                    if (app.lookup("cmb35").value == "") {
                        valChk = "설치 및 위탁정보 > 설치(신고)자";
                        return valChk;
                    }
                }
                if (app.lookup("cmb39").value == "99") { // 기타
                    if (app.lookup("ipb79").value == "") {
                        valChk = "시설정보 > 설치형태 기타내용";
                        return valChk;
                    }
                }
                if (app.lookup("cmb40").value == "99") { // 기타
                    if (app.lookup("ipb79").value == "") {
                        valChk = "시설정보 > 건물관리대장 주용도";
                        return valChk;
                    }
                }
            }
            
            if (app.lookup("cmb37").value == "") {
                valChk = "시설정보 > 건물소유형태";
                return valChk;
            }
            if (app.lookup("cmb37").value == "02") { // 임대
                if (app.lookup("cmb38").value == "") {
                    valChk = "시설정보 > 임대형태";
                    return valChk;
                }
            }
            
            var dsUseSpce = app.lookup("dsUseSpce");
            for (var i = 0; i < dsUseSpce.getRowCount(); i++) {
                if (dsUseSpce.getValue(i, "USE_SPCE_INFO_SE_CD") == "") {
                    valChk = "시설정보 > 사용공간정보";
                    return valChk;
                }
                if (dsUseSpce.getValue(i, "USE_SPCE_INFO_SE_CD") == "99") {
                    if (dsUseSpce.getValue(i, "USE_SPCE_INFO_ETC_CN")) {
                        valChk = "시설정보 > 기타공간정보";
                        return valChk;
                    }
                }
                if (dsUseSpce.getValue(i, "SNGA_USE_YN") == "") {
                    valChk = "시설정보 > 단독사용여부";
                    return valChk;
                }
                if (dsUseSpce.getValue(i, "USE_SPCE_CUNT") == "") {
                    valChk = "시설정보 > 개수";
                    return valChk;
                }
                if (dsUseSpce.getValue(i, "USE_SPCE_AR_VALUE") == "") {
                    valChk = "시설정보 > 면적";
                    return valChk;
                }
                if (val == "U04" || val == "U05" || val == "U06") {
                    if (dsUseSpce.getValue(i, "USE_SPCE_INFO_SE_CD") == "01") { // 침실
                        if (dsUseSpce.getValue(i, "BRM_AVRG_ACPTNC_NOPE") == "") {
                            valChk = "시설정보 > 침실당 평균 수용인원";
                            return valChk;
                        }
                    }
                }
            }
            
            if (val == "U02" || val == "U03") { // 청소년상담복지센터, 학교밖청소년지원센터
                // 청소년 시설
                var dsYngbgsFclty = app.lookup("dsYngbgsFclty");
                for (var i = 0; i < dsYngbgsFclty.getRowCount(); i++) {
                    if (dsYngbgsFclty.getValue(i, "SAMENS_INOFAB_YNGBGS_FCLTY_SE_CD") == "") {
                        valChk = "시설정보 > 청소년시설구분";
                        return valChk;
                    }
                    if (dsYngbgsFclty.getValue(i, "SAMENS_INOFAB_YNGBGS_FCLTY_SE_CD") == "99") {
                        if (dsYngbgsFclty.getValue(i, "ETC_YNGBGS_FCLTY_CN") == "") {
                            valChk = "시설정보 > 기타청소년시설";
                            return valChk;
                        }
                    }
                }
                // 분소운영
                var dsBrofaOper = app.lookup("dsBrofaOper");
                for (var i = 0; i < dsBrofaOper.getRowCount(); i++) {
                    if (dsBrofaOper.getValue(i, "BROFA_NM") == "") {
                        valChk = "운영정보 > 분소명";
                        return valChk;
                    }
                    if (dsBrofaOper.getValue(i, "BROFA_OPER_CS_CN") == "") {
                        valChk = "운영정보 > 분소운영사유";
                        return valChk;
                    }
                }
            }
            if (val == "U04") {
                var dsUseSpceInfo = app.lookup("dsUseSpceInfo");
                for (var i = 0; i < dsUseSpceInfo.getRowCount(); i++) {
                    if (dsUseSpceInfo.getValue(i, "BRM_AVRG_ACPTNC_NOPE") == "") {
                        valChk = "시설정보 > 차량종류";
                        return valChk;
                    }
                    if (dsUseSpceInfo.getValue(i, "BRM_AVRG_ACPTNC_NOPE") == "99") {
                        if (dsUseSpceInfo.getValue(i, "BRM_AVRG_ACPTNC_NOPE") == "") {
                            valChk = "시설정보 > 차량종류-기타";
                            return valChk;
                        }
                    }
                }
            }
            if (val == "U03") {
                if (app.lookup("rdb19") == "") {
                    valChk = "시설정보 > 설치여부";
                    return valChk;
                }
                if (app.lookup("rdb19") == "Y") { // 설치
                    var dsOschlYngbgsPrvuseSpace = app.lookup("dsOschlYngbgsPrvuseSpace");
                    if (dsOschlYngbgsPrvuseSpace.getRowCount() == 0) {
                        valChk = "시설정보 > 학교밖 청소년 전용공간";
                        return valChk;
                    } else {
                        for (var i = 0; i < dsOschlYngbgsPrvuseSpace.getRowCount(); i++) {
                            if (dsOschlYngbgsPrvuseSpace.getValue(i, "IAGRTE_YMD") == "") {
                                valChk = "시설정보 > 개소일자";
                                return valChk;
                            }
                            if (dsOschlYngbgsPrvuseSpace.getValue(i, "PRVUSE_SPCE_INSTL_LC_SE_CD") == "") {
                                valChk = "시설정보 > 설치위치";
                                return valChk;
                            }
                            if (dsOschlYngbgsPrvuseSpace.getValue(i, "PRVUSE_SPCE_SPRT_SE_CD") == "") {
                                valChk = "시설정보 > 설치비지원";
                                return valChk;
                            }
                            if (dsOschlYngbgsPrvuseSpace.getValue(i, "PRVUSE_SPCE_SPRT_SE_CD") == "99") {
                                if (dsOschlYngbgsPrvuseSpace.getValue(i, "PRVUSE_SPCE_SPRT_ETC_CN") == "") {
                                    valChk = "시설정보 > 설치비지원 기타";
                                    return valChk;
                                }
                            }
                        }
                    }
                }
            }
            var dsOperHour = app.lookup("dsOperHour");
            for (var i = 0; i < dsOperHour.getRowCount(); i++) {
                if (dsOperHour.getValue(i, "WORK_HR_OPSY_YN") == "N") {
                    if (dsOperHour.getValue(i, "WORK_BGNG_HR") == "") {
                        valChk = "운영정보 > 시작시간";
                        return valChk;
                    }
                    if (dsOperHour.getValue(i, "WORK_END_HR") == "") {
                        valChk = "운영정보 > 종료시간";
                        return valChk;
                    }
                }
            }
            if (val == "U02") {
                if (app.lookup("rdb21") == "Y") {
                    if (app.lookup("ipbYngbgsFcltyEtc28") == "") {
                        valChk = "청소년상담전화1388 > 전용회선";
                        return valChk;
                    }
                    if (app.lookup("ipbYngbgsFcltyEtc29") == "") {
                        valChk = "청소년상담전화1388 > 전용회선수";
                        return valChk;
                    }
                }
                if (app.lookup("rdb22") == "") {
                    valChk = "청소년상담전화1388 > 1388 회선과 행정회선 연결여부";
                    return valChk;
                }
                if (app.lookup("rdb23") == "") {
                    valChk = "청소년상담전화1388 > 상담전화녹음";
                    return valChk;
                }
                if (app.lookup("rdb24") == "") {
                    valChk = "청소년상담전화1388 > 발신번호확인";
                    return valChk;
                }
                if (app.lookup("rdb25") == "") {
                    valChk = "청소년상담전화1388 > 전화상담실 운영 여부";
                    return valChk;
                }
                if (app.lookup("rdb26") == "") {
                    valChk = "청소년상담전화1388 > 공통링고 사용여부";
                    return valChk;
                }
                var dsOperHour1388 = app.lookup("dsOperHour1388");
                for (var i = 0; i < dsOperHour1388.getRowCount(); i++) {
                    if (dsOperHour1388.getValue(i, "WORK_HR_OPSY_YN") == "N") {
                        if (dsOperHour1388.getValue(i, "WORK_BGNG_HR") == "") {
                            valChk = "청소년상담전화1388 > 시작시간";
                            return valChk;
                        }
                        if (dsOperHour1388.getValue(i, "WORK_END_HR") == "") {
                            valChk = "청소년상담전화1388 > 종료시간";
                            return valChk;
                        }
                    }
                }
                var dsTpriRcvr1388 = app.lookup("dsTpriRcvr1388");
                for (var i = 0; i < dsTpriRcvr1388.getRowCount(); i++) {
                    if (dsTpriRcvr1388.getValue(i, "TPRI_RCPTN_STAFF_SE_CD") == "99") {
                        if (dsTpriRcvr1388.getValue(i, "TPRI_RCPTN_STAFF_ETC_CN") == "") {
                            valChk = "청소년상담전화1388 > 수신직원기타";
                            return valChk;
                        }
                    }
                }
                var dsEcshgStaff1388 = app.lookup("dsEcshgStaff1388");
                for (var i = 0; i < dsEcshgStaff1388.getRowCount(); i++) {
                    if (dsEcshgStaff1388.getValue(i, "TPRI_RCPTN_STAFF_SE_CD") == "99") {
                        if (dsEcshgStaff1388.getValue(i, "ECSHG_STAFF_ETC_CN") == "") {
                            valChk = "청소년상담전화1388 > 전담직원기타";
                            return valChk;
                        }
                    }
                }
                var dsOperHnf1388 = app.lookup("dsOperHnf1388");
                for (var i = 0; i < dsOperHnf1388.getRowCount(); i++) {
                    if (dsOperHnf1388.getValue(i, "OPER_HNF_LCLAS_SE_CD") == "99") {
                        if (dsOperHnf1388.getValue(i, "OUTSD_HNF_ETC_CN") == "") {
                            valChk = "청소년상담전화1388 > 외부인력기타내용";
                            return valChk;
                        }
                    }
                }
            }
        }
    }
    return valChk;
}

function saveWorker() {
    
    var dmWorkerDetail = app.lookup("dmWorkerDetail");
    
    if (dmWorkerDetail.getValue("PRVUSE_JOIN_SCRIN_YN") == "Y" && ValueUtil.isNull(app.lookup("rdb1").value)) {
        util.Msg.alert(app, "상단의 종사자 전용 구분을 선택해주시기 바랍니다.");
        return;
    }
    
    dmWorkerDetail.setValue("ATFINO", atfino);
    
    // 추가정보 텝 validation 체크
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    var unitCd = app.lookup("cmb27").value;
    var orgCd = app.lookup("cmb29").value;
    var findRow = app.lookup("dsOrganization").findFirstRow("INST_NO == '" + orgCd + "'");
    var instTypeSeCd = "";
    if (findRow != null) {
        instTypeSeCd = app.lookup("dsOrganization").getValue(findRow.getIndex(), "INST_TYPE_SE_CD");
    }
    
    if (unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06") {
        if (instTypeSeCd == "5" || instTypeSeCd == "8") {
            var columns = dmCnterEnfsnInfo.getColumnNames();
            for (var j = 0; j < columns.length; j++) {
                if (columns[j] != "CNTER_PRECON_UNT_TASKWK_SE_CD") {
                    if (dmCnterEnfsnInfo.getValue(columns[j]) != "") { // 사용자가 입력한 데이터가 있음
                        if (dmCnterEnfsnInfo.getValue("FTE_YN") == "") {
                            util.Msg.alert(app, "추가정보 > 상근여부를 선택하세요.");
                            return;
                        }
                        if (dmCnterEnfsnInfo.getValue("FT_YN") == "") {
                            util.Msg.alert(app, "추가정보 > 전임여부를 선택하세요.");
                            return;
                        }
                        if (dmCnterEnfsnInfo.getValue("JBPS_SE_CD") == "99") {
                            if (dmCnterEnfsnInfo.getValue("JBPS_ETC_CN") == "") {
                                util.Msg.alert(app, "추가정보 > 직위 기타내용을 입력하세요.");
                                return;
                            }
                        }
                        if (dmCnterEnfsnInfo.getValue("RTRM_CS_SE_CD") == "99") {
                            if (dmCnterEnfsnInfo.getValue("RTRM_CS_ETC_CN") == "") {
                                util.Msg.alert(app, "추가정보 > 퇴직사유 기타내용을 입력하세요.");
                                return;
                            }
                        }
                        if (dmCnterEnfsnInfo.getValue("FT_YN") == "N") {
                            if (dmCnterEnfsnInfo.getValue("CTS_INST_NM") == "") {
                                util.Msg.alert(app, "추가정보 > 겸직기관을 입력하세요.");
                                return;
                            }
                            if (dmCnterEnfsnInfo.getValue("CTS_INST_JBPS_NM") == "") {
                                util.Msg.alert(app, "추가정보 > 겸직직위를 입력하세요.");
                                return;
                            }
                        }
                        if (dmCnterEnfsnInfo.getValue("EMPMN_INFO_MAJOR_SE_CD") == "99") {
                            if (dmCnterEnfsnInfo.getValue("EMPMN_INFO_MAJOR_SE_ETC_CN") == "") {
                                util.Msg.alert(app, "추가정보 > 전공 기타내용을 입력하세요.");
                                return;
                            }
                        }
                        var dsCnterEnfsnCerti = app.lookup("dsCnterEnfsnCerti");
                        for (var k = 0; k < dsCnterEnfsnCerti.getRowCount(); k++) {
                            if (dsCnterEnfsnCerti.getValue(k, "ENFSN_NTN_CERTI_SE_CD") == "99") {
                                if (dsCnterEnfsnCerti.getValue(k, "ENFSN_NTN_CERTI_SE_ETC_CN") == "") {
                                    util.Msg.alert(app, "추가정보 > 국가자격증 기타내용을 입력하세요.");
                                    return;
                                }
                            }
                        }
                        var dsCnterEnfsnYngbgsPrvateCerti = app.lookup("dsCnterEnfsnYngbgsPrvateCerti");
                        for (var l = 0; l < dsCnterEnfsnYngbgsPrvateCerti.getRowCount(); l++) {
                            if (dsCnterEnfsnCerti.getValue(k, "CERTI_NM") == "") {
                                util.Msg.alert(app, "추가정보 > 청소년관력자격증 자격증명을 입력하세요.");
                                return;
                            }
                        }
                    }
                }
            }
        } else {
            dmCnterEnfsnInfo.clear();
        }
    } else {
        dmCnterEnfsnInfo.clear();
    }
    
    // 추가정보 텝 validation 체크 끝
    
    util.Submit.send(app, "subWorkerSave", function(pbSuccess) {
        
        if (pbSuccess) {
            
            var dmMemberInfoCheck = app.lookup("dmMemberInfoCheck");
            
            //alert(dmMemberInfoCheck.getValue("resultStr"));
            
            if (dmMemberInfoCheck.getValue("resultStr") != null && dmMemberInfoCheck.getValue("resultStr") != "") {
                util.Msg.alert(app, dmMemberInfoCheck.getValue("resultStr"));
            } else {
                util.Msg.alert(app, "회원 가입이 신청되었습니다.", null, function() {
                    
                    var cmnStepProgress = app.lookup("cmnStepProgress");
                    cmnStepProgress.step = 4;
                    
                    util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["가입완료"]["tabId"]);
                    
                    util.Control.setVisible(app, false, ["btnSave", "btnAgree"]);
                    util.Control.setVisible(app, true, "btnLogin");
                    
                    if (document.querySelector(".cl-scrollbar") != null) {
                        document.querySelector(".cl-scrollbar").scrollTop = 0;
                    }
                    
                    test1 = false;
                    test2 = false;
                });
                
            }
        }
    });
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti6ValueChange(e) {
    
    var dti6 = e.control;
    
    var dmFullFourteen = app.lookup("dmFullFourteen");
    
    if (dti6.value < dmFullFourteen.getValue("fullFourteen")) {
        util.Control.setVisible(app, false, ["grp59"]);
        util.Control.setVisible(app, true, ["grp53"]);
    } else {
        util.Control.setVisible(app, false, ["grp53"]);
        util.Control.setVisible(app, true, ["grp59"]);
    }
    
}
//
///*
// * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
// * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
// */
//function onCmb21SelectionChange(e) {
//    var cmb21 = e.control;
//    selectSido(cmb21.value);
//}
//
///*
// * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
// * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
// */
//function onCmb12SelectionChange(e) {
//    var cmb12 = e.control;
//    selectSido(cmb12.value);
//}
//
//function selectSido(sido) {
//    
//    var dsAddrAreaSgg = app.lookup("dsAddrAreaSgg");
//    var dsAddrArea = app.lookup("dsAddrArea");
//    
//    var rowDatas = dsAddrArea.getRowDataRanged();
//    
//    //console.log("rowDatas", rowDatas);
//    
//    var arrTmp = new Array();
//    dsAddrAreaSgg.clear();
//    for (var i = 0; i < rowDatas.length; i++) {
//        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
//        if (rowDatas[i]["ENG_CTPV_NM"] == sido && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
//            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
//                var newRowData = {
//                    "SGG_CD": rowDatas[i]["SGG_CD"],
//                    "SGG_NM": rowDatas[i]["SGG_NM"]
//                };
//                //console.log("newRowData", newRowData);
//                dsAddrAreaSgg.pushRowData(newRowData);
//                dsAddrAreaSgg.commit();
//                arrTmp.push(rowDatas[i]["SGG_CD"]);
//            }
//        }
//    }
//    
//    //app.lookup("cmb12").value = "0";
//    app.lookup("cmb15").value = "0";
//    //app.lookup("cmb21").value = "0";
//    app.lookup("cmb22").value = "0";
//}

/*
 * "선택하기" 아웃풋(opt35)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt35Click(e) {
    var opt35 = e.control;
    
    //var orgCode = ""; //dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INST_NO");
    var dmOrgDetail = app.lookup("dmOrgDetail");
    var orgCode = dmOrgDetail.getValue("INST_NO");
    var orgName = dmOrgDetail.getValue("INST_NM");
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationUnitSystem", "기관 단위 시스템 관리", 435, 560, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        //console.log("dialog.returnValue", dialog.returnValue);
        var returnValue = dialog.returnValue;
        
        //console.log("returnValue", returnValue);
        
        //util.Submit.send(app, "subOrganizationDetail", function(pbSuccess) {
        //if (pbSuccess) {
        
        //var unitCode = dmOrgDetail.getValue("UNIT_CODE");
        
        if (returnValue != null) {
            
            var tmpArr = returnValue.indexOf("|") > -1 ? returnValue.split("|") : new Array(3);
            var unitCode = tmpArr[0];
            var unitName = tmpArr[1];
            var unitCount = tmpArr[2];
            
            dmOrgDetail.setValue("UNIT_NM", unitName);
            dmOrgDetail.setValue("UNIT_COUNT", Number(unitCount));
            
            //console.log("INST_NO", dmOrgDetail.getValue("INST_NO"));
            //console.log("UNIT_NM", dmOrgDetail.getValue("UNIT_NM"));
            
            util.Control.redraw(app, "ipb8");
            
            if (unitCode.indexOf(",4,") > -1 || unitCode.indexOf(",5,") > -1 || unitCode.indexOf(",6,") > -1) {
                util.Tab.setVisibleTabItem(app, "tab2", 2, true);
            } else {
                util.Tab.setVisibleTabItem(app, "tab2", 2, false);
            }
            
            if (unitCode.indexOf(",9,") > -1) {
                util.Tab.setVisibleTabItem(app, "tab2", 3, true);
            } else {
                util.Tab.setVisibleTabItem(app, "tab2", 3, false);
            }
        }
        
        app.lookup("tab2").redraw();
        //}
        //});
        
    }, {
        "orgCode": orgCode,
        "orgName": orgName
    });
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb23SelectionChange(e) {
    var cmb23 = e.control;
    
    //console.log("cmb23", cmb23.value);
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("INST_NO", cmb23.value);
    
    var dmOrgCode = app.lookup("dmOrgCode");
    dmOrgCode.setValue("orgCode", cmb23.value);
    
}

/*
 * "중복 확인" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e) {
    var btn7 = e.control;
    
    var ipb1 = app.lookup("ipb55");
    var id = ipb1.value;
    //alert(id);
    if (id == null) {
        util.Msg.alert(app, "아이디를 입력해주세요.");
        return;
    }
    
    var dmCheckId = app.lookup("dmCheckId");
    
    dmCheckId.setValue("id", id);
    
    //var checkVal = app.lookup("checkVal");
    //if (id == "test") {
    //checkVal.value = "사용불가";
    //} else {
    //checkVal.value = "사용가능";
    //}
    
    util.Submit.send(app, "subCheckIdDuplicate", function() {
        
        var checkVal = app.lookup("checkVal");
        
        //util.Msg.alert(app, "idExists : " + dmCheckId.getValue("idExists"));
        
        if (dmCheckId.getValue("idExists") == 1) {
            checkVal.value = "사용 불가";
        } else if (dmCheckId.getValue("idExists") == 0) {
            checkVal.value = "사용 가능";
        } else {
            checkVal.value = "";
        }
    });
    
}

/*
 * "중복 확인" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e) {
    var btn8 = e.control;
    
    var ipb1 = app.lookup("ipb56");
    var id = ipb1.value;
    //alert(id);
    if (id == null) {
        util.Msg.alert(app, "아이디를 입력해주세요.");
        return;
    }
    
    var dmCheckId = app.lookup("dmCheckId");
    
    dmCheckId.setValue("id", id);
    
    //var checkVal = app.lookup("checkVal");
    //if (id == "test") {
    //checkVal.value = "사용불가";
    //} else {
    //checkVal.value = "사용가능";
    //}
    
    util.Submit.send(app, "subCheckIdDuplicate", function() {
        
        var checkVal = app.lookup("checkVal4");
        
        //util.Msg.alert(app, "idExists : " + dmCheckId.getValue("idExists"));
        
        if (dmCheckId.getValue("idExists") == 1) {
            checkVal.value = "사용 불가";
        } else if (dmCheckId.getValue("idExists") == 0) {
            checkVal.value = "사용 가능";
        } else {
            checkVal.value = "";
        }
    });
    
}

/*
 * "로그인" 버튼(btnLogin)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLoginClick(e) {
    var btnLogin = e.control;
    
    app.close();
    
    self.close();
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb27SelectionChange(e) {
    var cmb27 = e.control;
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitTaskWork", cmb27.value);
    
    var ipb83 = app.lookup("ipb83"); // 깃플챗 아이디
    var opt197 = app.lookup("opt197");
    if (cmb27.value == "U11") {
        ipb83.readOnly = false;
        ipb83.visible = true;
        opt197.visible = true;
    } else {
        ipb83.value = "";
        ipb83.readOnly = true;
        ipb83.visible = false;
        opt197.visible = false;
    }
    
    util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsOrganization = app.lookup("dsOrganization");
            
            dsOrganization.clearFilter();
            
            var insertRow = dsOrganization.insertRow(dsOrganization.getRowCount() == 0 ? 0 : dsOrganization.getRowCount() - 1);
            var newRowData = {
                "INST_NO": "0",
                "INST_NM": "- 해당 사항 없음 -"
            };
            insertRow.setRowData(newRowData);
            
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
            
            var cmb26 = app.lookup("cmb26");
            cmb26.value = "";
            var cmb28 = app.lookup("cmb28");
            cmb28.value = "";
            var cmb29 = app.lookup("cmb29");
            cmb29.value = "";
            
            util.Control.redraw(app, ["cmb26", "cmb28", "cmb29"]);
        }
    });
    tabVisible();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb26SelectionChange(e) {
    var cmb26 = e.control;
    
    var cmb27 = app.lookup("cmb27");
    if (cmb27.value == "0") {
        util.Msg.alert(app, "단위 시스템을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas", rowDatas);
    var arrTmp = new Array();
    dsOrgRegionSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == cmb26.value && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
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
    
    var cmb28 = app.lookup("cmb28");
    cmb28.value = "";
    var cmb29 = app.lookup("cmb29");
    cmb29.value = "";
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb26.value != null && cmb26.value != "") {
    //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb26.value + "'");
    //}
    //console.log("dsOrgRegionSgg", dsOrgRegionSgg.getRowDataRanged())
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", app.lookup("cmb27").value);
    dmListParam.setValue("engCtpvNm", cmb26.value);
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    
    util.Control.redraw(app, ["cmb28"]);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb28SelectionChange(e) {
    var cmb28 = e.control;
    
    var cmb27 = app.lookup("cmb27");
    if (cmb27.value == "0") {
        util.Msg.alert(app, "단위 시스템을 선택해주시기 바랍니다.");
        return;
    }
    
    var cmb29 = app.lookup("cmb29");
    cmb29.value = "";
    
    var cmb26 = app.lookup("cmb26");
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb28.value != null && cmb28.value != "") {
    //dsOrganization.setFilter("RGN_CD == '" + cmb28.value + "'");
    //} else if (cmb26.value != null && cmb26.value != "") {
    //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb26.value + "'");
    //}
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", app.lookup("cmb27").value);
    
    if (cmb28.value != null && cmb28.value != "") {
        //dsOrganization.setFilter("RGN_CD == '" + cmb17.value + "'");
        
        dmListParam.setValue("rgnCd", cmb28.value);
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
        
    } else if (cmb26.value != null && cmb26.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb16.value + "'");
        
        dmListParam.setValue("engCtpvNm", cmb26.value);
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
function onCmb29SelectionChange(e) {
    setDept(e.control.value, 'cmb20', 'ipb35');
    
//    var cmb29 = e.control;
//    
//    // 기관을 선택할 때 해당 부서 목록을 가져온다.
//    var dmOrgCode = app.lookup("dmOrg");
//    dmOrgCode.setValue("orgCode", cmb29.value);
//    
//    var dsOrgDept = app.lookup("dsOrgDept");
//    
//    dsOrgDept.clearData();
//    
//    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
//        if (pbSuccess) {
//            var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
//            var newRowData = {
//                "INST_NO": cmb29.value,
//                "DEPT_CD": "000",
//                "DEPT_NM": "- 해당 사항 없음 -"
//            };
//            insertRow.setRowData(newRowData);
//            
//            var cmb30 = app.lookup("cmb30");
//            cmb30.value = "";
//        }
//    });
    tabVisible();
}

/*
 * 추가정보 tab visible set
 */

function tabVisible() {
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    dmCnterEnfsnInfo.clear();
    var unitCd = app.lookup("cmb27").value;
    var orgCd = app.lookup("cmb29").value;
    var findRow = app.lookup("dsOrganization").findFirstRow("INST_NO == '" + orgCd + "'");
    var instTypeSeCd = "";
    var bVisible = false;
    if (findRow != null) {
        instTypeSeCd = app.lookup("dsOrganization").getValue(findRow.getIndex(), "INST_TYPE_SE_CD");
    }
    if (unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06") {
        if (instTypeSeCd == "5" || instTypeSeCd == "8") {
            bVisible = true;
            app.lookup("opt150").value = app.lookup("cmb27").text;
            dmCnterEnfsnInfo.setValue("CNTER_PRECON_UNT_TASKWK_SE_CD", unitCd);
        } else {
            bVisible = false;
        }
    } else {
        bVisible = false;
    }
    
    if (bVisible) {
        app.lookup('tab1').getTabItemByID('5').visible = true;
        app.lookup('tab1').getTabItemByID('4').visible = false;
        app.lookup('tab1').getTabItemByID('3').visible = false;
        app.lookup('tab1').getTabItemByID('2').visible = false;
    } else {
        app.lookup('tab1').getTabItemByID('5').visible = false;
        app.lookup('tab1').getTabItemByID('4').visible = true;
        app.lookup('tab1').getTabItemByID('3').visible = true;
        app.lookup('tab1').getTabItemByID('2').visible = true;
    }
    //app.lookup("tab1").getTabItemByID("5").visible = bVisible; // 추가정보 텝 visible
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 국가자격증 추가
 */
function onComBtnGrid2Insert(e) {
    var comBtnGrid2 = e.control;
    var dsCnterEnfsnCerti = app.lookup("dsCnterEnfsnCerti");
    var row = app.lookup("grd7").getSelectedRowIndex();
    var untCd = app.lookup("cmb27").value;
    dsCnterEnfsnCerti.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untCd);
    dsCnterEnfsnCerti.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnCerti.setValue(row, "DEL_YN", "N");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 청소년관련 민간자격증
 */
function onComBtnGrid3Insert(e) {
    var comBtnGrid3 = e.control;
    var dsCnterEnfsnYngbgsPrvateCerti = app.lookup("dsCnterEnfsnYngbgsPrvateCerti");
    var row = app.lookup("grd8").getSelectedRowIndex();
    var untCd = app.lookup("cmb27").value;
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untCd);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "DEL_YN", "N");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 전문인력 양성교육
 */
function onComBtnGrid10Insert(e) {
    var comBtnGrid10 = e.control;
    var dsCnterEnfsnTrnngEdu = app.lookup("dsCnterEnfsnTrnngEdu");
    var row = app.lookup("grd9").getSelectedRowIndex();
    var untCd = app.lookup("cmb27").value;
    dsCnterEnfsnTrnngEdu.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untCd);
    dsCnterEnfsnTrnngEdu.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnTrnngEdu.setValue(row, "DEL_YN", "N");
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    var cmb4 = e.control;
    
}

/*
 * 인풋 박스에서 clear 이벤트 발생 시 호출.
 * 인풋박스에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onIpb8Clear(e) {
    var ipb8 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("UP_INST_NO", "");
    dmOrgDetail.setValue("UP_INST_NM", "");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb32SelectionChange(e) {
    //    var cmb32 = e.control;
    var val = app.lookup('cmb32').value;
    var oInstType = app.lookup('cmb4').value;
    var a = app.lookup('tab2').getTabItems();
    for (var i = 1; i < a.length; i++) {
        a[i].visible = false;
    }
    if (val == "U04" || val == "U05" || val == "U06") {
        util.Tab.setVisibleTabItem(app, "tab2", 2, true); // 2:행정정보시스템
    }
    if (val == "U09") {
        util.Tab.setVisibleTabItem(app, "tab2", 3, true); // 3:이주배경청소년지원재단
    }
    if ((oInstType == "5" || oInstType == "8") && !!val) { // 5:시도수행기관 8:시군구수행기관
        
        if (val == "U02" || val == "U03" || val == "U04" || val == "U05" || val == "U06") {
            util.Tab.setVisibleTabItem(app, "tab2", 4, true);
            util.Tab.setVisibleTabItem(app, "tab2", 5, true);
            util.Tab.setVisibleTabItem(app, "tab2", 6, true);
            util.Tab.setVisibleTabItem(app, "tab2", 7, true);
            util.Control.setEnable(app, true, "rdb28");
            app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "Y");
        } else {
            util.Control.setEnable(app, false, "rdb28");
            app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
        }
        if (val == "U02") {
            util.Tab.setVisibleTabItem(app, "tab2", 8, true);
        }
        var dmScrinControCmmnsCd = app.lookup("dmScrinControCmmnsCd");
        dmScrinControCmmnsCd.setValue("sUnitCode", val);
        util.Submit.send(app, "subScrinControCmmnsCd", function(pbSuccess) {
            if (pbSuccess) {
                function setGrp(grpId) {
                    var _grp = app.lookup(grpId).getChildren();
                    for (var i = 1; i < _grp.length; i++) {
                        var _id = _grp[i].id;
                        if (_id.indexOf('all') >= 0) continue;
                        if (_id.indexOf(val) >= 0) {
                            _grp[i].visible = true;
                        } else {
                            _grp[i].visible = false;
                        }
                    }
                    util.Control.redraw(app, grpId);
                }
                setGrp('grp66');
                setGrp('grp90');
                setGrp('grp91');
                setGrp('grp92');
                setGrp('grp93');
                //침실당 평균 수용인원 컬럼 처리
                var grd3 = app.lookup('grd3');
                if (val == "U04" || val == "U05" || val == "U06") {
                    grd3.columnVisible(5, true);
                } else {
                    grd3.columnVisible(5, false);
                }
            }
        });
    } else {
        util.Control.setEnable(app, false, "rdb28");
        app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
    }
    
    // 시도/시군구 값 세팅
    var cmb3 = app.lookup("cmb4"); // 시도 콤보
    var cmb7 = app.lookup("cmb5"); // 시도 콤보
    var cmb8 = app.lookup("cmb7"); // 시군구 콤보
    
    if (cmb3.value == "2") { // 시도
        cmb7.value = "0";
        cmb8.value = "0";
        cmb7.enabled = true;
        cmb8.enabled = false;
        
    } else if (cmb3.value == "3") { // 시군구
        cmb7.value = "0";
        cmb8.value = "0";
        cmb7.enabled = false;
        cmb8.enabled = true;
        
    } else {
        cmb7.value = "0";
        cmb8.value = "0";
        cmb7.enabled = false;
        cmb8.enabled = false;
    }
    
    // 자원제공주체
    var rdb14 = app.lookup("rdb30");
    
    if (app.lookup("cmb4").value == "6") {
        rdb14.value = "Y";
        rdb14.readOnly = true;
        
    } else {
        if (val == "U02" // 청소년상담복지센터
            ||
            val == "U03" // 학교밖청소년지원센터 
            ||
            val == "U04" // 청소년쉼터 
            ||
            val == "U05" // 청소년자립지원관
            ||
            val == "U06" // 청소년회복지원시설
            ||
            val == "U07" // 국립청소년디딤센터
            ||
            val == "U08" // 국립청소년인터넷드림마을
            ||
            val == "U09" // 이주배경청소년지원재단
            ||
            val == "U10" // 내일이룸학교
        ) {
            rdb14.value = "Y";
        }
        rdb14.readOnly = false;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb24SelectionChange2(e) {
    var cmb24 = e.control;
    var val = cmb24.value;
    app.lookup('grp103_all').visible = false;
    app.lookup('grp103_U04U05U06').visible = false;
    app.lookup('grp103_U03').visible = false;
    if (val == '03') {
        app.lookup('grp103_U03').visible = true;
    } else if (val == '02') {
        app.lookup('grp103_U04U05U06').visible = true;
    } else {
        app.lookup('grp103_all').visible = true;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb33SelectionChange(e) {
    var cmb33 = e.control;
    var val = cmb33.value;
    app.lookup('cmb34').value = '';
    if (val == '04') {
        app.lookup('cmb34').visible = true;
    } else {
        app.lookup('cmb34').visible = false;
    }
    app.lookup('ipb61').value = '';
    app.lookup('dti14').value = '';
    app.lookup('dti15').value = '';
    if (val == '01') {
        app.lookup('ipb61').enabled = false;
        app.lookup('dti14').enabled = false;
        app.lookup('dti15').enabled = false;
    } else {
        app.lookup('ipb61').enabled = true;
        app.lookup('dti14').enabled = true;
        app.lookup('dti15').enabled = true;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb37SelectionChange(e) {
    var val = app.lookup('cmb37').value;
    app.lookup('cmb38').value = '';
    if (val == '01') {
        app.lookup('cmb38').visible = false;
        app.lookup('ipb65').value = '';
        app.lookup('ipb67').value = '';
        app.lookup('ipb66').value = '';
        app.lookup('grp107_all').visible = false;
    } else {
        //임대
        app.lookup('cmb38').visible = true;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb38SelectionChange(e) {
    var cmb38 = e.control;
    var val = app.lookup('cmb37').value;
    var val2 = app.lookup('cmb38').value;
    if (!!val && !!val2) {
        app.lookup('ipb65').value = '';
        app.lookup('ipb67').value = '';
        app.lookup('ipb66').value = '';
        if (val == '02' && val2 == '0202') {
            app.lookup('grp107_all').visible = true;
        } else {
            app.lookup('grp107_all').visible = false;
        }
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb39SelectionChange(e) {
    var cmb39 = e.control;
    var val = cmb39.value;
    app.lookup('ipb79').value = '';
    if (val == '99') {
        app.lookup('ipb79').visible = true;
    } else {
        app.lookup('ipb79').visible = false;
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb40SelectionChange(e) {
    var cmb40 = e.control;
    var val = cmb40.value;
    app.lookup('ipb81').value = '';
    if (val == '99') {
        app.lookup('ipb81').visible = true;
    } else {
        app.lookup('ipb81').visible = false;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb41SelectionChange(e) {
    var cmb41 = e.control;
    var val = cmb41.value;
    app.lookup('ipb82').value = '';
    if (val == '99') {
        app.lookup('ipb82').visible = true;
    } else {
        app.lookup('ipb82').visible = false;
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb19SelectionChange(e) {
    var rdb19 = e.control;
    var val = rdb19.value;
    app.lookup('dsOschlYngbgsPrvuseSpace').revert();
    if (val == 'Y') {
        app.lookup('comBtnGrid6').enabled = true;
        app.lookup('grd1').enabled = true;
    } else if (val == 'N') {
        app.lookup('comBtnGrid6').enabled = false;
        app.lookup('grd1').enabled = false;
    }
}

/*
 * "담당자명 검색" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click2(e) {
    var btn6 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 단일 검색 팝업", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            //var txa4 = app.lookup("txa4");
            //txa4.value = dialog.returnValue;
            //txa4.value = JSON.stringify(returnValue.getDatas());
            //console.log("Datas", returnValue.getDatas());
            app.lookup("ipb20").value = returnValue.getValue("FLNM"); // 담당자명
            app.lookup("ipb21").value = returnValue.getValue("WRD_TELNO"); // 담당자 전화번호
            app.lookup("ipb22").value = returnValue.getValue("MBL_TELNO"); // 담당자 휴대전화번호
            app.lookup("cmnemailaddr2").value = returnValue.getValue("EML_ADDR"); // 담당자 이메일 주소
            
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
function onIpb20ValueChange(e) {
    var ipb20 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("PIC_ENFSN_NO", ""); // 담당자 종사자 번호
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb21ValueChange(e) {
    var ipb21 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("PIC_ENFSN_NO", ""); // 담당자 종사자 번호
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb22ValueChange(e) {
    var ipb22 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("PIC_ENFSN_NO", ""); // 담당자 종사자 번호
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb7ValueChange(e) {
    var ipb7 = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("PIC_ENFSN_NO", ""); // 담당자 종사자 번호
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb90ValueChange(e) {
    //    var ipb90 = e.control;
    //ipb84 : 단독사용 개수
    //ipb86 : 공동사용 개수
    //ipb85 : 합계 개수
    //ipb87 : 단독사용 면적
    //ipb88 : 공동사용 면적
    //ipb89 : 합계 면적
    var ipb84 = 0;
    var ipb86 = 0;
    var ipb87 = 0;
    var ipb88 = 0;
    var grd3 = app.lookup('grd3');
    var cnt = grd3.getDataRowCount();
    for (var i = 0; i < cnt; i++) {
        var data = grd3.getDataRow(i);
        var SNGA_USE_YN = data.getValue('SNGA_USE_YN');
        if (SNGA_USE_YN == 'Y') { //단독
            ipb84 += (data.getValue('USE_SPCE_CUNT') - 0);
            ipb87 += (data.getValue('USE_SPCE_AR_VALUE') - 0);
        } else if (SNGA_USE_YN == 'N') { //공용
            ipb86 += (data.getValue('USE_SPCE_CUNT') - 0);
            ipb88 += (data.getValue('USE_SPCE_AR_VALUE') - 0);
        }
    }
    app.lookup('ipb84').value = ipb84;
    app.lookup('ipb86').value = ipb86;
    app.lookup('ipb87').value = ipb87;
    app.lookup('ipb88').value = ipb88;
    app.lookup('ipb85').value = ipb84 + ipb86;
    app.lookup('ipb89').value = ipb87 + ipb88;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb53SelectionChange(e) {
    var cmb53 = e.control;
    app.lookup('ipb109').value = app.lookup('grd11').getDataRowCount();
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e) {
    var dti2 = e.control;
    if (!checkDate()) {
        dti2.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti3ValueChange(e) {
    var dti3 = e.control;
    if (!checkDate()) {
        dti3.value = "";
    }
}

function checkDate() {
    var dti2 = app.lookup("dti2");
    var dti3 = app.lookup("dti3");
    if (dti2.value != null && dti2.value != "" && dti3.value != null && dti3.value != "") {
        //console.log("dti1", dti1.value);
        //console.log("dti2", dti2.value);
        if (dti2.value > dti3.value) {
            util.Msg.alert(app, "적용시작일은 적용종료일보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}

/*
 * "기관명 조회 (참조)" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e) {
    var btn9 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationName", "기관명 조회", 435, 560, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
        }
        
    }, {
        "orgCode": "",
        "viewOnly": "1"
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb58SelectionChange(e) {
    var cmb58 = e.control;
    if (cmb58.value == "09") {
        app.lookup("grp79").getLayout().setColumnVisible(1, true);
        app.lookup("grp79").getLayout().setColumnVisible(2, false);
        app.lookup("dmCnterEnfsnInfo").setValue("JBPS_ETC_CN", "");
    } else if (cmb58.value == "99") {
        app.lookup("grp79").getLayout().setColumnVisible(1, false);
        app.lookup("grp79").getLayout().setColumnVisible(2, true);
        app.lookup("dmCnterEnfsnInfo").setValue("YNGBGS_CMPN_SE_CD", "");
    } else {
        app.lookup("grp79").getLayout().setColumnVisible(1, false);
        app.lookup("grp79").getLayout().setColumnVisible(2, false);
        app.lookup("dmCnterEnfsnInfo").setValue("JBPS_ETC_CN", "");
        app.lookup("dmCnterEnfsnInfo").setValue("YNGBGS_CMPN_SE_CD", "");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb55SelectionChange(e) {
    var cmb55 = e.control;
    if (cmb55.value == "99") {
        app.lookup("grp24").getLayout().setColumnVisible(1, true);
    } else {
        app.lookup("grp24").getLayout().setColumnVisible(1, false);
        app.lookup("dmCnterEnfsnInfo").setValue("RTRM_CS_ETC_CN", "");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb56SelectionChange(e) {
    var cmb56 = e.control;
    if (cmb56.value == "99") {
        app.lookup("grp20").getLayout().setColumnVisible(1, true);
        
    } else {
        app.lookup("grp20").getLayout().setColumnVisible(1, false);
        app.lookup("dmCnterEnfsnInfo").setValue("EMPMN_INFO_MAJOR_SE_ETC_CN", "");
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb16SelectionChange(e) {
    var rdb16 = e.control;
    if (rdb16.value == "Y") {
        util.Control.setEnable(app, false, "ipb72");
        util.Control.setEnable(app, false, "ipb73");
        app.lookup("dmCnterEnfsnInfo").setValue("CTS_INST_NM", "");
        app.lookup("dmCnterEnfsnInfo").setValue("CTS_INST_JBPS_NM", "");
    } else {
        util.Control.setEnable(app, true, "ipb72");
        util.Control.setEnable(app, true, "ipb73");
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb17SelectionChange(e) {
    var rdb17 = e.control;
    if (rdb17.value == "99") {
        app.lookup("grp89").getLayout().setColumnVisible(1, true);
    } else {
        app.lookup("grp89").getLayout().setColumnVisible(1, false);
        app.lookup("dmCnterEnfsnInfo").setValue("TLPHON_DSCSN_WORK_DT_ETC_CN", "");
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb28SelectionChange(e) {
    //var rdb28 = e.control;
    var rdb28 = app.lookup("rdb28");
    var val = app.lookup('cmb32').value;
    var oInstType = app.lookup('cmb4').value;
    var a = app.lookup('tab2').getTabItems();
    for (var i = 1; i < a.length; i++) {
        a[i].visible = false;
    }
    if (rdb28.value == "N") {
        util.Tab.setVisibleTabItem(app, "tab2", 4, false);
        util.Tab.setVisibleTabItem(app, "tab2", 5, false);
        util.Tab.setVisibleTabItem(app, "tab2", 6, false);
        util.Tab.setVisibleTabItem(app, "tab2", 7, false);
        util.Tab.setVisibleTabItem(app, "tab2", 8, false);
    } else {
        if (val == "U02" || val == "U03" || val == "U04" || val == "U05" || val == "U06") {
            util.Tab.setVisibleTabItem(app, "tab2", 4, true);
            util.Tab.setVisibleTabItem(app, "tab2", 5, true);
            util.Tab.setVisibleTabItem(app, "tab2", 6, true);
            util.Tab.setVisibleTabItem(app, "tab2", 7, true);
        }
        if (val == "U02") {
            util.Tab.setVisibleTabItem(app, "tab2", 8, true);
        }
    }
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb55Blur(e) {
    var ipb55 = e.control;
    
    if (ValueUtil.isNull(ipb55.value)) {
        return;
    }
    
    var testStr = ipb55.value.replace(/[0-9]/g, "");
    
    if (!/^[a-z0-9]+$/i.test(ipb55.value)) {
        util.Msg.alert(app, "아이디는 알파벳과 숫자로만 구성됩니다.");
        ipb55.value = "";
        
    } else if (testStr.length == 0) {
        util.Msg.alert(app, "아이디는 알파벳을 포함해야 합니다.");
        ipb55.value = "";
        
    } else if (ipb55.value.length < 6 || ipb55.value.length > 30) {
        util.Msg.alert(app, "아이디 길이는 6자 이상 30자 이하입니다.");
        ipb55.value = "";
    }
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb56Blur(e) {
    var ipb56 = e.control;
    
    var testStr = ipb56.value.replace(/[0-9]/g, "");
    
    if (!/^[a-z0-9]+$/i.test(ipb56.value)) {
        util.Msg.alert(app, "아이디는 알파벳과 숫자로만 구성됩니다.");
        ipb56.value = "";
        
    } else if (testStr.length == 0) {
        util.Msg.alert(app, "아이디는 알파벳을 포함해야 합니다.");
        ipb56.value = "";
        
    } else if (ipb56.value.length < 6 || ipb56.value.length > 30) {
        util.Msg.alert(app, "아이디 길이는 6자 이상 30자 이하입니다.");
        ipb56.value = "";
    }
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb55ValueChange(e) {
    var ipb55 = e.control;
    
    var checkVal = app.lookup("checkVal");
    checkVal.value = "";
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb56ValueChange(e) {
    var ipb56 = e.control;
    
    var checkVal = app.lookup("checkVal4");
    checkVal.value = "";
}

/*
 * "수정" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e) {
    var btn10 = e.control;
    
    var dsEducation = app.lookup("dsEducation");
    var grd14 = app.lookup("grd14");
    
    var dmEducation = app.lookup("dmEducation");
    dmEducation.build(dsEducation.getRowData(grd14.getSelectedRowIndex()));
    dsEducation.commit();
    dsEducation.setRowState(grd14.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp96"]);
    
    var btn13 = app.lookup("btn13");
    btn13.value = "저장";
}

/*
 * "삭제" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e) {
    var btn11 = e.control;
    
    var dsEducation = app.lookup("dsEducation");
    var grd14 = app.lookup("grd14");
    var checkedRows = grd14.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i = 0; i < checkedRows.length; i++) {
            grd14.deleteRow(checkedRows[i]);
        }
        dsEducation.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}

/*
 * "초기화" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e) {
    var btn12 = e.control;
    
    var dmEducation = app.lookup("dmEducation");
    dmEducation.reset();
    
    var dsEducation = app.lookup("dsEducation");
    dsEducation.commit();
    
    util.Control.redraw(app, ["grp96"]);
}

/*
 * "등록" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e) {
    var btn13 = e.control;
    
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
    if (!checkDate2()) {
        return;
    }
    var dsEducation = app.lookup("dsEducation");
    var dmWorker = app.lookup("dmWorkerDetail");
    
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
    util.Control.redraw(app, ["grp96"]);
    
    var btn13 = app.lookup("btn13");
    btn13.value = "등록";
}

function checkDate2() {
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
 * "수정" 버튼(btn18)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn18Click(e) {
    var btn18 = e.control;
    
    var dsWork = app.lookup("dsWork");
    var grd16 = app.lookup("grd16");
    
    var dmWork = app.lookup("dmWork");
    dmWork.build(dsWork.getRowData(grd16.getSelectedRowIndex()));
    dsWork.commit();
    dsWork.setRowState(grd16.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp103"]);
    
    var btn21 = app.lookup("btn21");
    btn21.value = "저장";
}

/*
 * "삭제" 버튼(btn19)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn19Click(e) {
    var btn19 = e.control;
    
    var dsWork = app.lookup("dsWork");
    var grd16 = app.lookup("grd16");
    var checkedRows = grd16.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i = 0; i < checkedRows.length; i++) {
            grd16.deleteRow(checkedRows[i]);
        }
        dsWork.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}

/*
 * "초기화" 버튼(btn20)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn20Click(e) {
    var btn20 = e.control;
    
    var dmWork = app.lookup("dmWork");
    dmWork.reset();
    
    var dsWork = app.lookup("dsWork");
    dsWork.commit();
    
    util.Control.redraw(app, ["grp103"]);
}

/*
 * "등록" 버튼(btn21)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn21Click(e) {
    var btn21 = e.control;
    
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
    if (!checkDate3()) {
        return;
    }
    
    var dsWork = app.lookup("dsWork");
    var dmWorker = app.lookup("dmWorkerDetail");
    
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
    util.Control.redraw(app, ["grp103"]);
    
    var btn21 = app.lookup("btn21");
    btn21.value = "등록";
    
}

function checkDate3() {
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

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti32ValueChange(e) {
    var dti32 = e.control;
    
    if (!checkDate3()) {
        dti32.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti33ValueChange(e) {
    var dti33 = e.control;
    
    if (!checkDate3()) {
        dti33.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti28ValueChange(e) {
    var dti28 = e.control;
    
    if (!checkDate2()) {
        dti28.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti29ValueChange(e) {
    var dti29 = e.control;
    
    if (!checkDate2()) {
        dti29.value = "";
    }
}

/*
 * "수정" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e) {
    var btn14 = e.control;
    
    var dsQualification = app.lookup("dsQualification");
    var grd15 = app.lookup("grd15");
    
    var dmQualification = app.lookup("dmQualification");
    dmQualification.build(dsQualification.getRowData(grd15.getSelectedRowIndex()));
    dsQualification.commit();
    dsQualification.setRowState(grd15.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp99"]);
    
    var btn17 = app.lookup("btn17");
    btn17.value = "저장";
    
    var atfino = dmQualification.getValue("ATFINO");
    
    //console.log("atfino 2", atfino);
    
    var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    var cmnsinglefileview6 = app.lookup("cmnsinglefileupload6");
    
    cmnsinglefileupload3.setAppProperty("atfino", atfino);
    cmnsinglefileview6.setAppProperty("atfino", atfino);
    
    cmnsinglefileupload3.callAppMethod("getFiles");
    cmnsinglefileview6.callAppMethod("getFiles");
    
}

/*
 * "삭제" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e) {
    var btn15 = e.control;
    
    var dsQualification = app.lookup("dsQualification");
    var grd15 = app.lookup("grd15");
    var checkedRows = grd15.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i = 0; i < checkedRows.length; i++) {
            grd15.deleteRow(checkedRows[i]);
        }
        dsQualification.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}

/*
 * "초기화" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e) {
    var btn16 = e.control;
    
    var dmQualification = app.lookup("dmQualification");
    dmQualification.reset();
    var dsQualification = app.lookup("dsQualification");
    dsQualification.commit();
    
    var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    cmnsinglefileupload3.callAppMethod("removeAllFiles");
    var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
    cmnsinglefileview1.callAppMethod("removeAllFiles");
    
    var btn17 = app.lookup("btn17");
    btn17.value = "등록";
    
    util.Control.redraw(app, ["grp99"]);
}

/*
 * "등록" 버튼(btn17)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn17Click(e) {
    var btn17 = e.control;
    
    var dmQualification = app.lookup("dmQualification");
    var dsQualification = app.lookup("dsQualification");
    
    var mngSn = dmQualification.getValue("QLFC_INFO_SN");
    var checkCnt = dsQualification.getConditionalRowCount("QLFC_INFO_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt == 0) {
        var maxMngSn = dsQualification.getConditionalMax(null, "QLFC_INFO_SN");
        //console.log("maxMngSn", maxMngSn);
        dmQualification.setValue("QLFC_INFO_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
    }
    
    var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    
    //console.log("QLFC_INFO_SN", dmQualification.getValue("QLFC_INFO_SN"));
    //console.log("cmnsinglefileupload1 atfino", cmnsinglefileupload1.getAppProperty("atfino"));
    //console.log("cmnsinglefileupload1 atcmflClNm", cmnsinglefileupload1.getAppProperty("atcmflClNm"));
    
    cmnsinglefileupload3.callAppMethod("send", test);
    
}

function test() {
    
    var dmQualification = app.lookup("dmQualification");
    
    var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    var atfino = cmnsinglefileupload3.getAppProperty("atfino");
    
    //console.log("atfino", atfino);
    
    if (dmQualification.getValue("ATFINO") != atfino) {
        dmQualification.setValue("ATFINO", atfino);
    }
    
    //dmQualification.reset();
    
    //cmnsinglefileupload3.callAppMethod("removeAllFiles");
    
    //var cmnsinglefileview6 = app.lookup("cmnsinglefileupload6");
    //cmnsinglefileview6.callAppMethod("removeAllFiles");
    
    if (dmQualification.getValue("CERTI_NM") == null || dmQualification.getValue("CERTI_NM") == "") {
        util.Msg.alert(app, "자격증명을 입력해주시기 바랍니다.");
        return;
    }
    if (!checkDate4()) {
        return;
    }
    
    var dsQualification = app.lookup("dsQualification");
    var dmWorker = app.lookup("dmWorkerDetail");
    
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

function checkDate4() {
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

function setQualification(qlfcInfoMngNo) {
    
    //console.log("qlfcInfoMngNo", qlfcInfoMngNo);
    
    var dmQualification = app.lookup("dmQualification");
    var dsQualification = app.lookup("dsQualification");
    
    dmQualification.setValue("QLFC_INFO_MNG_NO", qlfcInfoMngNo);
    dmQualification.setValue("DEL_YN", "N");
    
    //console.log("dmQualification", dmQualification.getDatas());
    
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
    
    //dmQualification.reset();
    dmQualification.clear();
    
    setTimeout(function() {
        
        var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
        cmnsinglefileupload3.callAppMethod("removeAllFiles");
        
        var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
        cmnsinglefileview1.callAppMethod("removeAllFiles");
        
    }, 400);
    
    //app.lookup("btn16").click();
    
    util.Control.redraw(app, ["grp99"]);
    
    var btn17 = app.lookup("btn17");
    btn17.value = "등록";
    
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti31ValueChange(e) {
    var dti31 = e.control;
    
    if (!checkDate4()) {
        dti31.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti30ValueChange(e) {
    var dti30 = e.control;
    
    if (!checkDate4()) {
        dti30.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e) {
    var dti1 = e.control;
    
    if (!checkDate5()) {
        dti1.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti10ValueChange(e) {
    var dti10 = e.control;
    
    if (!checkDate5()) {
        dti10.value = "";
    }
}

function checkDate5() {
    //var dti7 = app.lookup("dti1");
    //var dti9 = app.lookup("dti10");
    //if (dti7.value != null && dti7.value != "" && dti9.value != null && dti9.value != "") {
    //console.log("dti1", dti1.value);
    //console.log("dti2", dti2.value);
    //if (dti7.value > dti9.value) {
    //util.Msg.alert(app, "입사일은 퇴사일보다 클 수 없습니다.");
    //return false;
    //}
    //}
    return true;
}

// 휴대폰 본인 인증
var DRMOK_window;

function openDRMOKWindow() {
    window.name = 'sendJsp';
    DRMOK_window = window.open(request_url, 'DRMOKWindow', 'width=425,height=550,scrollbars=no,toolbar=no,location=no,directories=no,status=no');
    DRMOK_window.focus();
    if (DRMOK_window == null) {
        util.Msg.alert(app, " ※ 윈도우 XP SP2 또는 인터넷 익스플로러 7 사용자일 경우에는 \n    화면 상단에 있는 팝업 차단 알림줄을 클릭하여 팝업을 허용해 주시기 바랍니다. \n\n※ MSN,야후,구글 팝업 차단 툴바가 설치된 경우 팝업허용을 해주시기 바랍니다.");
    }
}

window.addEventListener("message", (event) => {
    
    if (typeof event.data == "object"
        //&& event.data.indexOf("completeInit") == -1 
        //&& event.data.indexOf("closeDialog") == -1
    ) {
        
        if (event.data["signType"] == "7") {
            //console.log("회원 가입 공동 인증서");
            check1(event.data);
            
        } else if (event.data["birthday"]) {
            //console.log("회원 가입 휴대폰 인증");
            check(event.data);
            
        } else if (event.data["type"] == "simple") {
            //console.log("회원 가입 간편 인증");
            checkSimple(event.data);
        }
        
    }
}, false);

function check1(data) {
    
    var signerDN = data["signerDN"];
    
    util.Submit.send(app, "subCheckCertificateDuplicate", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmCertificateDuplicate = app.lookup("dmCertificateDuplicate");
            
            if (dmCertificateDuplicate.getValue("existCount") > 0) {
                
                util.Msg.alert(app, "이미 등록되어 있는 공동인증서 정보가 있습니다.");
                
            } else {
                
                var dmWorkerDetail = app.lookup("dmWorkerDetail");
                
                dmWorkerDetail.setValue("BRTH_YMD", birthday);
                dmWorkerDetail.setValue("OFCERT_ME_CERT_DN_VALUE_CN", signerDN);
                
                var cmnStepProgress = app.lookup("cmnStepProgress");
                cmnStepProgress.step = 3;
                
                //util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["종사자"]["tabId"]);
                util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["가입 구분 선택"]["tabId"]);
                
                util.Control.setVisible(app, false, ["btnAgree", "btnLogin"]);
                util.Control.setVisible(app, true, ["btnSave"]);
            }
        }
    });
}

function check(data) {
    
    birthday = data["birthday"];
    gender = data["gender"];
    name = data["name"];
    telnum = data["telnum"];
    
    util.Submit.send(app, "subCheckPhoneDuplicate", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmPhoneDuplicate = app.lookup("dmPhoneDuplicate");
            
            if (dmPhoneDuplicate.getValue("existCount") > 0) {
                
                util.Msg.alert(app, "이미 등록되어 있는 인증 정보가 있습니다.");
                
            } else {
                
                var dmWorkerDetail = app.lookup("dmWorkerDetail");
                
                dmWorkerDetail.setValue("SXDC_SE_CD", gender == "남자" ? "M" : gender == "여자" ? "F" : "");
                dmWorkerDetail.setValue("BRTH_YMD", birthday);
                dmWorkerDetail.setValue("FLNM_ENCPT", name);
                dmWorkerDetail.setValue("MBL_TELNO_ENCPT", util.Validator.phoneFormatter(telnum, 1));
                
                var cmnStepProgress = app.lookup("cmnStepProgress");
                cmnStepProgress.step = 3;
                
                //util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["종사자"]["tabId"]);
                util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["가입 구분 선택"]["tabId"]);
                
                util.Control.setVisible(app, false, ["btnAgree", "btnLogin"]);
                util.Control.setVisible(app, true, ["btnSave"]);
            }
        }
    });
}

function doSignData(num) {
    
    var signData = $("#signData").val();
    
    if (signData.length < 1) {
        util.Msg.alert(app, '폼 데이터를 입력하세요.');
        $("#signData").focus();
        return;
    }
    
    var userId1 = ""; //$("#userId1").val();
    var userId2 = ""; //$("#userId2").val();
    
    var userBirthday1 = ""; //$("#userBirthday1").val();
    var userBirthday2 = ""; //$("#userBirthday2").val();
    
    if (num == 7) { // 공동인증서 본인인증        
        document.reqForm.signType.value = "7";
        
    } else if (num == 1) { // 인증서 인증(로그인)
        
        document.reqForm.signType.value = "2";
        
    } else if (num == 2) { // 인증서 (재)등록
        
        document.reqForm.signType.value = "1";
        document.reqForm.loginId.value = userId2;
        document.reqForm.birthday.value = userBirthday2;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 (재)등록을 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        if (document.reqForm.birthday.value == null || document.reqForm.birthday.value == "") {
            util.Msg.alert(app, "생년월일을 입력해주시기 바랍니다.");
            return;
        } else if (document.reqForm.birthday.value.length != 8) {
            util.Msg.alert(app, "생년월일은 8자리 숫자로 입력해주시기 바랍니다.");
            return;
        }
        
    } else if (num == 3) { // 인증서 삭제
        
        document.reqForm.signType.value = "3";
        document.reqForm.loginId.value = userId2;
        document.reqForm.birthday.value = userBirthday2;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 삭제를 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        if (document.reqForm.birthday.value == null || document.reqForm.birthday.value == "") {
            util.Msg.alert(app, "생년월일을 입력해주시기 바랍니다.");
            return;
        } else if (document.reqForm.birthday.value.length != 8) {
            util.Msg.alert(app, "생년월일은 8자리 숫자로 입력해주시기 바랍니다.");
            return;
        }
        
    } else if (num == 4) { // 금융 인증서 인증(로그인)
        
        document.reqForm.signType.value = "5";
        
    } else if (num == 5) { // 금융 인증서 (재)등록
        
        document.reqForm.signType.value = "4";
        document.reqForm.loginId.value = userId1;
        document.reqForm.birthday.value = userBirthday1;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 (재)등록을 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        if (document.reqForm.birthday.value == null || document.reqForm.birthday.value == "") {
            util.Msg.alert(app, "생년월일을 입력해주시기 바랍니다.");
            return;
        } else if (document.reqForm.birthday.value.length != 8) {
            util.Msg.alert(app, "생년월일은 8자리 숫자로 입력해주시기 바랍니다.");
            return;
        }
        
    } else if (num == 6) { // 금융 인증서 삭제
        
        document.reqForm.signType.value = "6";
        document.reqForm.loginId.value = userId1;
        document.reqForm.birthday.value = userBirthday1;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 삭제를 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        if (document.reqForm.birthday.value == null || document.reqForm.birthday.value == "") {
            util.Msg.alert(app, "생년월일을 입력해주시기 바랍니다.");
            return;
        } else if (document.reqForm.birthday.value.length != 8) {
            util.Msg.alert(app, "생년월일은 8자리 숫자로 입력해주시기 바랍니다.");
            return;
        }
    }
    
    //alert("loginId : " + document.reqForm.loginId.value);
    //console.log("num", num);
    
    if (num == 1 || num == 2 || num == 3 || num == 7) {
        document.reqForm.signOrigin.value = document.reqForm.signData.value;
        magicline.uiapi.MakeSignData(signData, null, mlCallBack);
        
    } else if (num == 4 || num == 5 || num == 6) { // 금융 인증서 로그인
        document.reqForm.signOrigin.value = document.reqForm.signData.value;
        magicline.uiapi.MakeSignData(signData, "fincert", mlCallBack);
    }
}

function mlCallBack(code, message) {
    
    if (code == 0) {
        
        document.reqForm.sign.value = encodeURIComponent(message.encMsg);
        document.reqForm.submit();
        //결과값출력
        //signResultDrawler(message);
        
    } else {
        util.Msg.alert(app, "결과값 수신에 실패하였습니다.");
        return;
    }
}

function init_popup_auth() {
    /* 1. 간편인증 인증요청  */
    // eziok_std_process(간편인증 인증요청 생성 URL, 웹브라우져타입[WB:웹브라우져, MB:모바일웹, MWV:모바일웹View], callback함수명)
    eziok_std_process("https://gov.youthsafety.go.kr/eziok/eziok_auth.jsp", "WB", "printResult");
}

function checkSimple(data) {
    
    var id = $("#userId4").val();
    var birthday = data["userbirthday"];
    var name = data["userName"];
    var telnum = data["userphone"];
    var ci = data["ci"];
    
    if (ci == null || ci.trim() == "") {
        util.Msg.alert(app, "본인인증 CI 값이 없습니다.");
        
    } else {
        var dmSimpleDuplicate = app.lookup("dmSimpleDuplicate");
        dmSimpleDuplicate.setValue("ci", ci);
        
        util.Submit.send(app, "subCheckSimpleDuplicate", function(pbSuccess) {
            if (pbSuccess) {
                
                var dmPhoneDuplicate = app.lookup("dmSimpleDuplicate");
                
                if (dmPhoneDuplicate.getValue("existCount") > 0) {
                    
                    util.Msg.alert(app, "이미 등록되어 있는 인증 정보가 있습니다.");
                    
                } else {
                    
                    var dmWorkerDetail = app.lookup("dmWorkerDetail");
                    
                    dmWorkerDetail.setValue("FLNM_ENCPT", name);
                    dmWorkerDetail.setValue("BRTH_YMD", birthday);
                    dmWorkerDetail.setValue("MBL_TELNO_ENCPT", telnum);
                    dmWorkerDetail.setValue("SNS_SIMPC_CERT_DN_VALUE_CN", ci);
                    
                    var cmnStepProgress = app.lookup("cmnStepProgress");
                    cmnStepProgress.step = 3;
                    
                    //util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["종사자"]["tabId"]);
                    util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["가입 구분 선택"]["tabId"]);
                    
                    util.Control.setVisible(app, false, ["btnAgree", "btnLogin"]);
                    util.Control.setVisible(app, true, ["btnSave"]);
                    
                }
            }
        });
    }
    // 간편 인증 등록
    /*
    $.ajax({
        url : contextPath + "/isry/itgcm/sysmgmt/userlogin/simpleRegist.do",
        data : { id : id, birthday : birthday, ci : ci },
        method : "POST",
        dataType : "json"
    })
    .done(function(json) {

        //console.log("json", json);

        if (json["result"] == 1) {
            alert("등록되었습니다.");
        } else {
            alert(json["msg"]);
        }
        
    })
    .fail(function(xhr, status, errorThrown) {
        alert("오류가 발생했습니다.\n오류명 : " + errorThrown + "\n상태 : " + status);
    });
    */
}

/*
 * 공동인증서 본인인증 에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrpCert1Click(e) {
    var grpCert1 = e.control;
    
    doSignData(7); // 공동인증서 본인인증
}

/*
 * "닫기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    util.Msg.confirm(app, "회원가입을 취소 하시겠습니까?\n작성된 내용은 저장되지 않습니다.", null, function() {
        window.close();
    });
}


/*
 * 휴대폰인증 에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrpCert2Click(e) {
    var grpCert2 = e.control;
    
    openDRMOKWindow();
}

/*
 * 간편인증 에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrpCert3Click(e) {
    var grpCert3 = e.control;
    
    if (isInternet) {
        init_popup_auth();
        
    } else {
        util.Msg.alert(app, "인터넷망에서 이용 가능합니다.");
    }
}

/*
 * 사용자 정의 컨트롤에서 addr-change 이벤트 발생 시 호출.
 * 주소 변경 후 이벤트 (e.userData["zipNoValue"], e.userData["roadAddrValue"], e.userData["dtlAddrValue"], e.userData["AddrRowData"])
 */
function onCmnaddrsearch1AddrChange2(e) {
    var cmnaddrsearch1 = e.control;
    
    var addrRowData = e.userData["AddrRowData"];
        
    var admCode = addrRowData.getValue("ADM_CODE");
    var tmp3 = addrRowData.getValue("SI_NM");
    var tmp4 = addrRowData.getValue("SGG_NM");
    
    var admCodeSi = admCode.substring(0, 2) + "00000000";
    var admCodeSgg = admCode.substring(0, 5) + "00000";
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    dmOrgDetail.setValue("CTPV_LINK_PBADMS_RGN_CD", admCodeSi);
    dmOrgDetail.setValue("SGG_LINK_PBADMS_RGN_CD", admCodeSgg);
    dmOrgDetail.setValue("EMD_LINK_PBADMS_RGN_CD", admCode);
    
    var cmb4 = app.lookup("cmb6");
    var cmb4Items = cmb4.getItems();
    for (var i = 0; i < cmb4Items.length; i++) {
        if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb4Items[i].label.trim()) {
            cmb4.value = cmb4Items[i].value;
            break;
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onIpb8Search(e){
    var ipb8 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationName", "기관명 선택", 435, 560, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            var arrStr = returnValue.split("|");
            
            var instNo = arrStr[0];
            var instNm = arrStr[1];
            
            var dmOrgDetail = app.lookup("dmOrgDetail");
            dmOrgDetail.setValue("UP_INST_NO", instNo);
            
            var ipb8 = app.lookup("ipb8");
            ipb8.value = instNm;
        }
        
    }, {
        "orgCode": ""
    });
}

/*
 * "종사자 일반가입" 아웃풋(opt99)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt99Click(e){
    var opt99 = e.control;

    var cmnStepProgress = app.lookup("cmnStepProgress");
    cmnStepProgress.step = 4;
    
    var dmWorkerDetail = app.lookup("dmWorkerDetail");
    dmWorkerDetail.setValue("PRVUSE_JOIN_SCRIN_YN", "N");
    
    util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["종사자"]["tabId"]);
}

/*
 * "전용 가입" 아웃풋(opt100)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt100Click(e){
    var opt100 = e.control;
    
    var cmnStepProgress = app.lookup("cmnStepProgress");
    cmnStepProgress.step = 4;
    
    var rdb1 = app.lookup("rdb1");
    rdb1.value = "";
    
    var cmb12 = app.lookup("cmb12");
    cmb12.value = "";
    var cmb13 = app.lookup("cmb13");
    cmb13.value = "";
    var cmb14 = app.lookup("cmb14");
    cmb14.value = "";
    
    var dmWorkerDetail = app.lookup("dmWorkerDetail");
    dmWorkerDetail.setValue("UNT_TASKWK_SE_CD", "1");
    dmWorkerDetail.setValue("PRVUSE_JOIN_SCRIN_YN", "Y");
    
    util.Tab.setSelectedTabItemById(app, "mainTab", moContMap["전용 가입"]["tabId"]);
    
    util.Submit.send(app, "subSelectCommonCodeJoinRights", function(pbSuccess) {
    	if (pbSuccess) {
    		
    	}
    });
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;

    var dmPart = app.lookup("dmPart");
    dmPart.setValue("part", rdb1.value);
    var grp60 = app.lookup("grp60");
    
    var dmWorkerDetail = app.lookup("dmWorkerDetail");
    
    if (rdb1.value == "05") {
        dmWorkerDetail.setValue("UNT_TASKWK_SE_CD", "U03");  // 교육부인 경우
    } else {
        dmWorkerDetail.setValue("UNT_TASKWK_SE_CD", "U01");
    }
    
    if (rdb1.value == "01" ) {
        //여성가족부
        setDept('1000000948', 'cmb15', 'ipb33');
        grp60.getLayout().setRowVisible(7, false);
        dmWorkerDetail.setValue("OGDP_INST_NO", "1000000948");        
    } else if (rdb1.value == "02"){
        //중앙관리기관
        setDept('1000000949', 'cmb15', 'ipb33');
        grp60.getLayout().setRowVisible(7, false);
        dmWorkerDetail.setValue("OGDP_INST_NO", "1000000949");
    } else {
        // 지자체, 경찰청, 교육부인 경우
        grp60.getLayout().setRowVisible(7, true);
        var dsOrgDept = app.lookup("dsOrgDept");
        dsOrgDept.clearData();
        app.lookup('cmb15').value = '';
        app.lookup('ipb33').value = '';
        app.lookup('ipb33').visible = false;
        dmWorkerDetail.setValue("OGDP_INST_NO", "");

        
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
        
        dmListParam.setValue("part", rdb1.value);
    
        util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
                var dsOrganization = app.lookup("dsOrganization");
                
                dsOrganization.clearFilter();
                
                var insertRow = dsOrganization.insertRow(dsOrganization.getRowCount() == 0 ? 0 : dsOrganization.getRowCount() - 1);
                var newRowData = {
                    "INST_NO": "0",
                    "INST_NM": "- 해당 사항 없음 -"
                };
                insertRow.setRowData(newRowData);
                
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
                
                var cmb12 = app.lookup("cmb12");
                cmb12.value = "";
                var cmb13 = app.lookup("cmb13");
                cmb13.value = "";
                var cmb14 = app.lookup("cmb14");
                cmb14.value = "";
                
                util.Control.redraw(app, ["cmb12", "cmb13", "cmb14"]);
            }
        });
    }
    
    // 직위 코드 단위 시스템
    var unitCode = "U01";
    if (rdb1.value == "05") {  // 교육부일 경우만
        unitCode = "U03";
    }
    if(rdb1.value == '04' || rdb1.value == '05'){
        //20230128_강화영_경찰청, 교육부는 직위를 직접입력만 가능하게 함
        var dsJbpsSeCd = app.lookup("dsJbpsSeCd");
        dsJbpsSeCd.clear();
        var insertRow1 = dsJbpsSeCd.insertRow(1);
        var newRowData1 = {
            "CMMNS_CD_ID" : "JBPS_SE_CD",
            "CMMNS_CD_VALUE" : "0",
            "CMMNS_CD_VALUE_NM" : "기타 (직접입력)",
            "ADDTNG_MNG_VALUE1" : "",
            "ADDTNG_MNG_VALUE2" : "",
            "ADDTNG_MNG_VALUE3" : "",
            "ADDTNG_MNG_VALUE4" : "",
            "ADDTNG_MNG_VALUE5" : "",
            "USE_YN" : "Y",
            "SRTNG_SQNCE" : ""
        };
        insertRow1.setRowData(newRowData1);
        app.lookup('cmb2').value = '0';
        app.lookup('cmb2').visible = false;
        var ipb29 = app.lookup('ipb29');
        ipb29.readOnly = false;
        ipb29.visible = true;
        ipb29.value = "";
        app.lookup("grp57").getLayout().setColumnVisible(0, false);
        
        util.Control.redraw(app, ["cmb2","ipb29","grp57"]);
    }else{
        var ipb29 = app.lookup('ipb29');
        ipb29.readOnly = true;
        ipb29.visible = false;
        ipb29.value = "";
        app.lookup('cmb2').value = '';
        app.lookup('cmb2').visible = true;
        app.lookup("grp57").getLayout().setColumnVisible(0, true);
        util.Control.redraw(app, ["cmb2","ipb29","grp57"]);
        
        var dsCommParam = app.lookup("dsCommParam");
        dsCommParam.clear();
        var insertRow = dsCommParam.insertRow(1);
        var newRowData = {"CMMNS_ID": "JBPS_SE_CD", "UNIT_CODE": unitCode, "DS_NAME": "dsJbpsSeCd"};
        insertRow.setRowData(newRowData);
        
        util.Submit.send(app, "subSelectCommonCodeUnit", function(pbSuccess) {
            if (pbSuccess){
                var dsJbpsSeCd = app.lookup("dsJbpsSeCd");
                var count = dsJbpsSeCd.getRowCount();
                var insertRow1 = dsJbpsSeCd.insertRow(count + 1);
                var newRowData1 = {
                    "CMMNS_CD_ID" : "JBPS_SE_CD",
                    "CMMNS_CD_VALUE" : "0",
                    "CMMNS_CD_VALUE_NM" : "기타 (직접입력)",
                    "ADDTNG_MNG_VALUE1" : "",
                    "ADDTNG_MNG_VALUE2" : "",
                    "ADDTNG_MNG_VALUE3" : "",
                    "ADDTNG_MNG_VALUE4" : "",
                    "ADDTNG_MNG_VALUE5" : "",
                    "USE_YN" : "Y",
                    "SRTNG_SQNCE" : ""
                };
                insertRow1.setRowData(newRowData1);
            }
        });
    }
    
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb12SelectionChange(e){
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
    
    var cmb13 = app.lookup("cmb13");
    cmb13.value = "";
    var cmb14 = app.lookup("cmb14");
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
    
    util.Control.redraw(app, ["cmb13"]);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb13SelectionChange(e){
    var cmb28 = e.control;
    
    var cmb29 = app.lookup("cmb14");
    cmb29.value = "";
    
    var cmb26 = app.lookup("cmb12");
    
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
function onCmb2SelectionChange(e){
    var cmb2 = e.control;
    var ipb29 = app.lookup("ipb29");
    if (cmb2.value == "0") {
        ipb29.readOnly = false;
        ipb29.visible = true;
        ipb29.value = "";
    } else {
        ipb29.readOnly = true;
        ipb29.visible = false;
        ipb29.value = cmb2.text;
    }
    
}

/*
 * "중복 확인" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var ipb1 = app.lookup("ipb5");
    var id = ipb1.value;
    //alert(id);
    if (id == null) {
        util.Msg.alert(app, "아이디를 입력해주세요.");
        return;
    }
    
    var dmCheckId = app.lookup("dmCheckId");
    
    dmCheckId.setValue("id", id);
    
    //var checkVal = app.lookup("checkVal");
    //if (id == "test") {
    //checkVal.value = "사용불가";
    //} else {
    //checkVal.value = "사용가능";
    //}
    
    util.Submit.send(app, "subCheckIdDuplicate", function() {
        
        var checkVal = app.lookup("checkVal2");
        
        //util.Msg.alert(app, "idExists : " + dmCheckId.getValue("idExists"));
        
        if (dmCheckId.getValue("idExists") == 1) {
            checkVal.value = "사용 불가";
        } else if (dmCheckId.getValue("idExists") == 0) {
            checkVal.value = "사용 가능";
        } else {
            checkVal.value = "";
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb14SelectionChange(e){
    var cmb29 = e.control;
    setDept(e.control.value, 'cmb15', 'ipb33');
    
//    // 기관을 선택할 때 해당 부서 목록을 가져온다.
//    var dmOrgCode = app.lookup("dmOrg");
//    dmOrgCode.setValue("orgCode", cmb29.value);
//    
//    var dsOrgDept = app.lookup("dsOrgDept");
//    
//    dsOrgDept.clearData();
//    
//    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
//        if (pbSuccess) {
//            var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
//            var newRowData = {
//                "INST_NO": cmb29.value,
//                "DEPT_CD": "000",
//                "DEPT_NM": "- 기타 (직접입력) -"
//            };
//            insertRow.setRowData(newRowData);
//            
//            var cmb30 = app.lookup("cmb15");
//            cmb30.value = "";
//        }
//    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb15SelectionChange(e){
    var cmb15 = e.control;
    
    var ipb29 = app.lookup("ipb33");
    if (cmb15.value == "000") {
        ipb29.readOnly = false;
        ipb29.visible = true;
        ipb29.value = "";
    } else {
        ipb29.readOnly = true;
        ipb29.visible = false;
        ipb29.value = "";
    }
    
}

function onCmb20SelectionChange(e){
    var cmb15 = e.control;
    
    var ipb29 = app.lookup("ipb35");
    if (cmb15.value == "000") {
        ipb29.readOnly = false;
        ipb29.visible = true;
        ipb29.value = "";
    } else {
        ipb29.readOnly = true;
        ipb29.visible = false;
        ipb29.value = "";
    }
    
}

function setDept(orgCode, deptCmd, deptEtcText){
    // 기관을 선택할 때 해당 부서 목록을 가져온다.
    var dmOrgCode = app.lookup("dmOrg");
    dmOrgCode.setValue("orgCode", orgCode);
    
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
                app.lookup('grp65').getLayout().setColumnVisible(0, false);
                app.lookup('grp63').getLayout().setColumnVisible(0, false);
                app.lookup(deptEtcText).value = '';
                app.lookup(deptEtcText).visible = true; 
            }else{
                app.lookup(deptCmd).value = '';
                app.lookup(deptCmd).visible = true;
                app.lookup('grp65').getLayout().setColumnVisible(0, true);
                app.lookup('grp63').getLayout().setColumnVisible(0, true);
                app.lookup(deptEtcText).value = '';
                app.lookup(deptEtcText).visible = false;    
            }
            util.Control.redraw(app, ['grp65', 'grp63']);
        }
    });
}
