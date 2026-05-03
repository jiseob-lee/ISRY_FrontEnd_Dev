/************************************************
 * @파일명 : main.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 11. 27. 오후 4:21:30
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

/************************************************
 * 공통 모듈 선언
 ************************************************/
var util = createCommonUtil();
var comDiv;
var comMdiClose;

/************************************************
 * 전역 변수 선언
 ************************************************/
var _originalOrder = new cpr.utils.ObjectMap(); // 컨트롤 순서
var mMaxWindowCnt = 100; // 임시로 100개 셋팅
var mbCollapsed = false;
var mnInitGrpAsideMenuSize = 230;
var msDefaultTime = "30:00";
var msTimerInterval = "";
var mbSelectHome = true;
var mnZoomRate = 100;
var mcUntTaskwkGrpLayout = null;        // 단위업무 선택 Layout

//var latestTime;
//var expireTime;
var timeInterval = 1000; // 1초 간격 호출
//var firstLocalTime = 0;
//var elapsedLocalTime = 0;
//var stateExpiredTime = false;
var timer;
var timerArr = new Array();
var timeGap = 0;

var closeAction = "o";

var zoomOutFloatConst = {
    top : "92px",
    left : "260px",
    bottom : "40px",
    right: "10px"
};

var zoomInFloatConst = {
    top : "38px",
    left : "10px",
    bottom : "10px",
    right: "10px"
};

/************************************************
 * 사용자 정의 함수
 ************************************************/

cpr.core.NotificationCenter.INSTANCE.subscribe(util.Msg.MSG_TOPIC_ID, this, function(poMsgInfo) {
    
    var vcNotiToastr = app.lookup("notiToastr");
    
    if (poMsgInfo["TYPE"] == "SUCCESS") {
        vcNotiToastr.success(poMsgInfo["MSG"]);
    } else if (poMsgInfo["TYPE"] == "INFO") {
        vcNotiToastr.info(poMsgInfo["MSG"]);
    } else if (poMsgInfo["TYPE"] == "WARNING") {
        vcNotiToastr.warning(poMsgInfo["MSG"]);
    } else if (poMsgInfo["TYPE"] == "DANGER") {
        vcNotiToastr.danger(poMsgInfo["MSG"]);
    } else {
        if (!ValueUtil.isNull(poMsgInfo["DELAY"])) {
            vcNotiToastr.infoDelay = poMsgInfo["DELAY"];
        } else {
            vcNotiToastr.infoDelay = 2000;
        }
        poMsgInfo["TYPE"] = "INFO";
        vcNotiToastr.info(poMsgInfo["MSG"]);
    }
});

/**
 * 메인 화면에 transition 으로 인해 그리드 column넓이를 재계산을 위한 redraw
 */
function transitionEnd() {
    
    var container = app.getContainer();
    var layout = container.getLayout();
    var animationDuration = layout.animationDuration;
    
    //animation duration이 0일경우 다시 그리지 않는다.
    if (animationDuration == 0) {
        return;
    }
    
    var transitionTime = (animationDuration * 1000);
    var event = new cpr.events.CAppEvent('windowResize');
    
    setTimeout(function() {
        app.lookup("mdiCn").redraw();
        
        // 분할 플로팅 그룹 위치 재설정 추가 (2021.10.06 추가)
        comDiv.updateFloatConstraint();
        
        app.dispatchEvent(event);
    }, transitionTime);
}

/**
 * Left 트리 메뉴를 숨깁니다.
 */
function collapseSideMenu() {
    
    var vcGrpCont = app.getContainer();
    // left 메뉴  
    var vcGrpAside = app.lookup("grpAside");
    // 토클
    var vcBtnToggle = app.lookup("btnToggle");
    //헤더
    var vcGrpHeader = app.lookup("grpHeader");
    //MDI
    var vcMdiCn = app.lookup("mdiCn");
    
    if (app.targetScreen.name === "default") {
        
        /* 상태에 따라 컨트롤 크기 및 위치 변경 */
        vcGrpCont.updateConstraint(vcGrpAside, {
            left: "-240px"
        });
        
        vcGrpCont.updateConstraint(vcBtnToggle, {
            left: "10px"
        });
        
        vcGrpCont.updateConstraint(vcMdiCn, {
            left: "20px"
        });
        
        vcGrpCont.updateConstraint(vcGrpHeader, {
            left: "10px"
        });
    }
    
}

/**
 * Left 트리 메뉴를 펼칩니다.
 */
function expandSideMenu() {
    var vcGrpCont = app.getContainer();
    var vcGrpAside = app.lookup("grpAside");
    var vcBtnToggle = app.lookup("btnToggle");
    var vcGrpHeader = app.lookup("grpHeader");
    var vcMdiCn = app.lookup("mdiCn");
    
    /* 상태에 따라 컨트롤 크기 및 위치 변경 */
    vcGrpCont.updateConstraint(vcGrpAside, {
        left: "0px"
    });
    
    vcGrpCont.updateConstraint(vcBtnToggle, {
        left: "250px"
    });
    
    vcGrpCont.updateConstraint(vcGrpHeader, {
        left: "250px"
    });
    
    vcGrpCont.updateConstraint(vcMdiCn, {
        left: "260px"
    });
    
    /* 레프트 메뉴 에니메이션 효과 지정*/
    vcGrpAside.style.css("opacity", "0");
    vcGrpAside.style.animateTo({
        "opacity": "1"
    }, 0.3, cpr.animation.TimingFunction.EASE_IN_OUT);
    
}

/**
 * 
 * @param {cpr.controls.TreeItem} pcItem
 */
function toggleMenuItem(pcItem) {
    var vcTreMenu = app.lookup("treMenu");
    
    /* 클릭한 아이템이 최상위 아이템인 경우 모든 아이템 닫기 */
    if (ValueUtil.isNull(pcItem.parentItem)) {
        if (!vcTreMenu.isExpanded(pcItem)) {
            vcTreMenu.collapseAllItems();
        }
    }
    
    vcTreMenu.toggle(pcItem);
}

/**
 * 메뉴를 오픈합니다
 * @param {cpr.controls.Item} pcItem
 */
function openMenuItem(pcItem) {
    
    var selectedMenu = pcItem.row;
    var appId = selectedMenu.getValue("URL_ADDR");
    
    if (appId) {
        //메뉴경로 지정 (UP_MENU_ID 컬럼을 가져감)
        doOpenMenu(appId, selectedMenu);
    }
}

/**
 * 다이렉트로 MDI에 메뉴를 오픈하는 경우 사용
 * @param {String} appId
 */
function doDirectOpenToMdi(psOpenAppId, psMenuNm, pfCallBack, psMenuNo) {
    
    if (psOpenAppId.indexOf(".clx") == -1) {
        psOpenAppId += ".clx";
    }
    
    var ds = new cpr.data.DataSet("ds");
    ds.addColumn(new cpr.data.header.DataHeader("MENU_TYPE", "string"));
    ds.addColumn(new cpr.data.header.DataHeader("MENU_NO", "string"));
    ds.addColumn(new cpr.data.header.DataHeader("MENU_NM", "string"));
    ds.addColumn(new cpr.data.header.DataHeader("URL_ADDR", "string"));
    
    if (!ValueUtil.isNull(psMenuNo)) { // 메뉴 번호 고유값이 있는경우 경우 메뉴에 등록되고 독립적인 메뉴로 판단(appStack 적용시 필요)
        var voDsMenuList = app.lookup("dsMenuList");
        var voFindRow = voDsMenuList.findFirstRow("MENU_NO == '" + psMenuNo + "'");
        ds.addRowData({
            "MENU_TYPE": "REGIS_MENU",
            "MENU_NO": psMenuNo,
            "MENU_NM": voFindRow.getValue("MENU_NM"),
            "URL_ADDR": voFindRow.getValue("URL_ADDR")
        });
    } else {
        ds.addRowData({
            "MENU_TYPE": "DIRECT_MENU",
            "MENU_NO": null,
            "MENU_NM": psMenuNm,
            "URL_ADDR": psOpenAppId
        });
    }
    
    //    else if (ValueUtil.isNull(psMenuNm)) { // 메뉴명이 없는 경우 appID로 등록된 독립적인 메뉴로 판단(다중으로 사용되는 화면 clx의 경우 메뉴명을 필히 등록해야함)
    //        var voDsMenuList = app.lookup("dsMenuList");
    //        var voFindRow = voDsMenuList.findFirstRow("URL_ADDR == '" + psOpenAppId + "'");
    //        ds.addRowData({
    //            "MENU_TYPE": "REGIS_MENU",
    //            "MENU_NO": psMenuNo,
    //            "MENU_NM": voFindRow.getValue("MENU_NM"),
    //            "URL_ADDR": voFindRow.getValue("URL_ADDR")
    //        });
    //    }
    doOpenMenu(psOpenAppId, ds.getRow(0), pfCallBack);
    
}
exports.doDirectOpenToMdi = doDirectOpenToMdi;

function generateRandomIntegerInRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 메인 MDI에 메뉴 컨텐츠를 추가합니다.
 * @param {String} appId
 * @param {cpr.data.IDataRow} poRow
 * @param {function} pfCallBack?
 */
function doOpenMenu(appId, poRow, pfCallBack) {
    
    if (appId.indexOf(".clx") != -1) {
        appId = appId.substring(0, appId.lastIndexOf(".clx"));
    }
    
    var mdiCn = app.lookup("mdiCn");
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    var vsMenuNo = poRow.getValue("MENU_NO");
    var vsMenuNm = poRow.getValue("MENU_NM");
    
    var vsOutsdProgrmYn = poRow.getValue("OUTSD_PROGRM_YN");
    
    if (vsOutsdProgrmYn == "Y") {
        var windowFeatures = "left=100, top=100, width=1620, height=1450";
        window.open(poRow.getValue("URL_ADDR"), generateRandomIntegerInRange(2, 10000) + "", windowFeatures);
        return;
    }
    
    var isExistItem = isExistTabItem(appId, poRow);
    
    //console.log("isExistItem", isExistItem);
    
    var voLoadApps = cpr.core.Platform.INSTANCE.getAllLoadedApps();
    var voLoadApp = null;
    for (var i = voLoadApps.length; i > 0; i--) {
        if (appId == voLoadApps[i - 1].id) {
            voLoadApp = voLoadApps[i - 1];
            break;
        }
    }
    
    //if (isExistItem) {
    if (isExistItem != 3) {
        
        //console.log("isExistItem....");
        
        if (pfCallBack != null && typeof pfCallBack == "function") {
            
            var flag2 = false;
            
            if (vcFindItem) {
                
                //console.log("vcFindItem.....");
                
                var vsMenuInfo = vcFindItem.userAttr("__menuInfo");
                var vsTargerMenuNo = "";
                var vsTargerMenuNm = "";
                
                if (!ValueUtil.isNull(vsMenuInfo)) {
                    var voMenuInfo = JSON.parse(vcFindItem.userAttr("__menuInfo"));
                    vsTargerMenuNo = voMenuInfo["MENU_NO"];
                    vsTargerMenuNm = voMenuInfo["MENU_NM"];
                }
                
                if (vsMenuNm == vsTargerMenuNm) {
                    
                    //console.log("vcFindItem2.....");
                    
                    flag2 = true;
                    pfCallBack(vcFindItem.content);
                }
                
                
            } else if (voLoadApp) {
                //console.log("voLoadApp.....");
                voLoadApp.getInstances().some(function (item) {
                    if (item.app.id == appId) {
                        flag2 = true;
                        pfCallBack(item);
                    }
                });
            }
            
            if (flag2) {
                return;
            }
            
        } else {
            //console.log("pfCallBack is null.");
            if (isExistItem == 1) {
                return;
            }
        }
        
        //if (pfCallBack != null && typeof pfCallBack == "function") {
            //pfCallBack(vcFindItem.content);
        //}

    }
    
    var items = app.lookup("cmbLayout").getSelection();
    //console.log("items", items);
    //console.log("label", items[0].label);
    //if (pfCallBack != null && items[0].label != "default" && isExistItem == 3) {
    //if ((items[0].label != "default" && isExistItem == 3 ) 
            //|| (isExistItem == 2 && pfCallBack != null)) {
    if (items[0].label != "default" && (isExistItem == 3 || isExistItem == 2)) { 
        return;
    }
    
    var items = app.lookup("cmbLayout").getSelection();
    //console.log("items", items);
    //console.log("label", items[0].label);
    //if (pfCallBack != null && items[0].label != "default" && isExistItem == 3) {
    //if ((items[0].label != "default" && isExistItem == 3 ) 
            //|| (isExistItem == 2 && pfCallBack != null)) {
    if (items[0].label != "default" && (isExistItem == 3 || isExistItem == 2)) { 
        return;
    }
    
    var items = app.lookup("cmbLayout").getSelection();
    //console.log("items", items);
    //console.log("label", items[0].label);
    //if (pfCallBack != null && items[0].label != "default" && isExistItem == 3) {
    //if ((items[0].label != "default" && isExistItem == 3 ) 
            //|| (isExistItem == 2 && pfCallBack != null)) {
    if (items[0].label != "default" && (isExistItem == 3 || isExistItem == 2)) { 
        return;
    }
    
    //오픈 창갯수 제한 
    if (mdiCn.getTabItems().length > mMaxWindowCnt - 1) {
        //프로그램 탭은 @개를 초과할 수 없습니다. \n열려있는 프로그램을 닫은후 선택해 주세요.
        util.Msg.alert(app, "프로그램 탭은 10개를 초과할 수 없습니다.", [mMaxWindowCnt]);
        return;
    }
    
    var vbExists = false;
    
    if (comDiv.getDivGroup() == null) {
        mdiCn.setSelectedTabItem(vcFindItem);
    } else {
        comDiv.getDivGroup().getChildren().forEach(function(each) {
            if (each.type == "embeddedapp") {
                if (each.getEmbeddedAppInstance().app.id == appId) {
                    vbExists = true;
                }
            }
        });
    }
    
    // 동일한 화면 추가 제외
    if (!vbExists) {
        
        /* 화면분할 유지한 채 메뉴 오픈 */
        comDiv.selectMenu(appId, poRow, {
            text: poRow.getValue("MENU_NM"),
            tooltip: poRow.getValue("MENU_NM"),
            closable: true
        }, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
            
            // 화면 최소 크기를 지정합니다.(스크린 기준크기 1280 + 10px)
            //pcEmb.app.setPreferredSize(1290, -1);
            pcEmb.app.setPreferredSize(-1, -1);
            // 위 부분에서 -1 로 수정한 부분은 종사자 수정을 내 정보 수정에서 연 후에 종사자 정보 수정에서 열면 팝업 폭이 넓어지는 현상 때문에 수정한 것임. (이지섭. 2023.08.21)
            
            // 앱 스택에 화면 스택을 쌓는다.
            util.AppStack.push(appId, poRow.getRowData());
            
            pcEmb.addEventListener("init", function(e) {
                
                var vsPrgRmCn = poRow.getValue("PROGRAM_RM_CN");
                if (!ValueUtil.isNull(vsPrgRmCn)) {
                    pcEmb.getEmbeddedAppInstance().setAppProperty("PROGRAM_RM_CN", vsPrgRmCn);
                }
                
                var vsParaCn = poRow.getValue("PARA_CN");
                if (!ValueUtil.isNull(vsParaCn)) {
                    pcEmb.getEmbeddedAppInstance().setAppProperty("PARA_CN", vsParaCn);
                }
            });
            
            pcEmb.addEventListener("load", function( /* cpr.events.CEvent */ e) {
                doFillLayoutHeigth(e.control);
                
                // 줌 배율을 적용합니다.
                setZoom(pcEmb, mnZoomRate);
                
                pcEmb.getEmbeddedAppInstance().getContainer().getChildren().forEach(function(ctrl) {
                    if (ctrl instanceof cpr.controls.MDIFolder) {
                        if (ctrl.getTabItems().length > 0) {
                            ctrl.getTabItems().forEach(function(item) {
                                if (item.content instanceof cpr.controls.EmbeddedApp) {
                                    
                                    item.content.addEventListenerOnce("load", function( /* cpr.events.CEvent */ embe) {
                                        doFillLayoutHeigth(embe.control);                                                                               
                                    });
                                    
                                    item.content.removeEventListeners("screen-change");
                                    item.content.addEventListener("screen-change", function( /* cpr.events.CEvent */ embe) {
                                        doFillLayoutHeigth(embe.control);
                                    });
                                } else {
                                    // mdi 내부에 구성된 기본 컨텐츠                                    
                                    doFillLayoutHeigth(item.content);
                                }
                            });
                        }
                    }
                });
                
                pcEmb.removeEventListeners("screen-change");
                pcEmb.addEventListener("screen-change", function( /* cpr.events.CEvent */ e) {
                    doFillLayoutHeigth(e.control);
                });
            });
            
            if (pfCallBack != null && typeof pfCallBack == "function") {
                pfCallBack(pcEmb);
            }
        });
    }
    
}
exports.doOpenMenu = doOpenMenu;

/**
 * 해당 메뉴가 이미 오픈되어 있는지 여부를 반환한다.
 * @param psAppId
 * @param {cpr.data.IDataRow} poRow
 */
function isExistTabItem(psAppId, poRow) {
    var vcMdiCn = app.lookup("mdiCn");
    var voItems = vcMdiCn.getTabItems();
    
    var vsMenuNo = poRow.getValue("MENU_NO");
    var vsMenuNm = poRow.getValue("MENU_NM");
    var vsMenuType = poRow.getValue("MENU_TYPE");
    
    
    var flag1 = false;
    
    if (voItems != null && voItems.length > 0) {
        var allreadyOpen = voItems.some(function(item) {
            if (!item.content) return false;
            var vsMenuInfo = item.userAttr("__menuInfo");
            var vsTargerMenuNo = "";
            var vsTargerMenuNm = "";
            
            if (!ValueUtil.isNull(vsMenuInfo)) {
                var voMenuInfo = JSON.parse(item.userAttr("__menuInfo"));
                vsTargerMenuNo = voMenuInfo["MENU_NO"];
                vsTargerMenuNm = voMenuInfo["MENU_NM"];
            }
            
            // 화면에서 다이렉트로 메뉴를 오픈한경우 id와 메뉴명으로 비교
            if (vsMenuType == "DIRECT_MENU") {
                if (item.content.app && item.content.app.id == psAppId && vsMenuNm == vsTargerMenuNm) {
                    vcMdiCn.setSelectedTabItem(item);
                    flag1 = true;
                    //return true;
                }
            } else if (item.content.app) { // embeddedApp            
                if (item.content.app != null && item.content.app.id == psAppId && vsMenuNo == vsTargerMenuNo) {
                    vcMdiCn.setSelectedTabItem(item);
                    flag1 = true;
                    //return true;
                }
            } else { // embeddedPage
                if (item.content != null && item.content.src == psAppId && vsMenuNo == vsTargerMenuNo) {
                    vcMdiCn.setSelectedTabItem(item);
                    flag1 = true;
                    //return true;
                }
            }
            //return false;
        });
        //return allreadyOpen;
    } else {
        //return false;
    }
    
    if (flag1) {
        //return flag1;
        return 1;
    }
    
    
    var flag = false;
    
    var voLoadApps = cpr.core.Platform.INSTANCE.getAllLoadedApps();
    for (var i = voLoadApps.length; i > 0; i--) {
        if (psAppId == voLoadApps[i - 1].id) {
            //vcMdiCn.setSelectedTabItem(voLoadApps[i - 1]);
            //voLoadApps[i - 1]
            flag = true;
            break;
        }
    }
    
    if (flag) {
        return 2;
    } else {
        return 3;
    }
    //return flag;
}
exports.isExistTabItem = isExistTabItem;

function doFillLayoutHeigth(pcChild) {
    
    /**@type cpr.core.AppInstance*/
    var childApp, voAppContainer;
    
    if (pcChild instanceof cpr.controls.EmbeddedApp) {
        childApp = pcChild.getEmbeddedAppInstance();
        voAppContainer = childApp.getContainer();
        
    } else {
        voAppContainer = pcChild;
        childApp = pcChild.getAppInstance();
    }
    
    var vsFixLayout = voAppContainer.userData("fixLayout");
    
    if (vsFixLayout == "Y") return;
    
    //앱컨테이너가 버티컬 레이아웃이고 작업영역그룹이 하나이거나 해당 컨테이너의 자식컨트롤 중 fillLayout 사용자정의속성이 Y인 그룹의
    // 높이를 화면에 꽉차게 재정의
    var vcFillLayout;
    var flExclusionHeight = 0;
    var vaChildren = voAppContainer.getChildren();
    
    var vaFillLayout = vaChildren.filter(function(each) {
        return "Y" == each.userAttr("fillLayout");
    });
    
    var vaDisableBoxIds = voAppContainer.getChildren().filter(function(child) {
        return child.type == "container" &&
            (child.id != "grpSearch" && child.id != "grpHeader" && child.id != "grpFltBtns" && child.style.getClasses().indexOf("search-box") == -1 && child.visible == true);
    });
    
    if (vaFillLayout.length == 1) {
        vcFillLayout = vaFillLayout[0];
    } else if (vaDisableBoxIds.length >= 1) {
        vcFillLayout = vaDisableBoxIds[0];
    } else {
        return;
    }
    
    if (vcFillLayout && voAppContainer.getLayout() instanceof cpr.controls.layouts.VerticalLayout) {
        
        // 업무 화면 Container는 버티컬 레이아웃
        var vnEmbContSpacing = voAppContainer.getLayout().spacing;
        
        vaChildren.forEach(function(ctrl) {
            if (ctrl.id != vcFillLayout.id) {
                
                // visible false 제외
                if (ctrl.visible == false) return;
                
                // 플로팅 컨트롤 제외
                if (voAppContainer.getChild(ctrl.id).isFloated()) {
                    return;
                }
                
                var voChildConst = voAppContainer.getConstraint(ctrl);
                var vsRectHeight = ctrl.getActualRect().height;
                var vnHeight;
                
                if (vsRectHeight > 0 && vsRectHeight != null && vsRectHeight != undefined) {
                    vnHeight = ctrl.getActualRect().height;
                } else {
                    var vsHeight = voChildConst.height;
                    vnHeight = vsHeight.replace("px", "");
                }
                
                flExclusionHeight += vnEmbContSpacing;
                flExclusionHeight += ValueUtil.fixNumber(vnHeight);
                
            }
        });
        
        var vnEmbHeight = voAppContainer.getConstraint(vcFillLayout).height;
        var vnEmbActualHeight = childApp.getActualRect().height;
        
        if (!vnEmbHeight) {
            return;
        }
        
        var vnEmbHeight = vnEmbHeight.replace("px", "");
        vnEmbHeight = ValueUtil.fixNumber(vnEmbHeight);
        
        //보수적으로 데이터 레이아웃 높이가 800이 넘으면 기존 유지
        if (vnEmbHeight > 800) {
            voAppContainer.userData("fixLayout", "Y");
            return;
        }
        
        var mainHeight = app.getActualRect().height;
        mnZoomRate
        if (mainHeight >= 600) {
            
            var embHeight = voAppContainer.getConstraint(vcFillLayout).height;
            var embActlHeight = childApp.getActualRect().height;
            
            if (embHeight.indexOf("calc(100%") < 0) {
                vcFillLayout.userAttr("origin.height", embHeight);
            }
            
            var poConstraint = {
                // top + 20px, bottom margin + 10px 씩
                height: "calc(100% - " + (flExclusionHeight + 20 + 10) + "px)"
                
            };
            
        } else {
            
            var vsHeightPx = "680px";
            var vsFillLayoutOrgH = vcFillLayout.userAttr("origin.height");
            
            if (!ValueUtil.isNull(vsFillLayoutOrgH)) {
                vsHeightPx = vsFillLayoutOrgH;
            }
            var poConstraint = {
                height: vsHeightPx
                /*  , minHeight: 500
                  , autoSize: "height"*/
            };
        }
        voAppContainer.updateConstraint(vcFillLayout, poConstraint);
    }
}
exports.doFillLayoutHeigth = doFillLayoutHeigth;

/**
 * 현재메뉴의 메뉴 path 리턴
 * @param {String} psMenuId
 */
function getMenuPath(psMenuId) {
    /** @type cpr.data.DataSet */
    var voAllMenus = app.lookup("dsMenuList");
    if (voAllMenus == null) return "";
    
    var voCurrMenu = voAllMenus.findFirstRow("MENU_NO == '" + psMenuId + "'");
    var vaMenuPathId = [];
    var vaMenuPathNm = [];
    var voMenu = null;
    
    while (true) {
        voMenu = voAllMenus.findFirstRow("MENU_NO == '" + psMenuId + "'");
        if (voMenu == null) break;
        if (voMenu.getValue("UP_MENU_ID") == "") {
            vaMenuPathId.push(voMenu.getValue("MENU_NO"));
            vaMenuPathNm.push(voMenu.getValue("MENU_NM"));
            break;
        }
        
        vaMenuPathId.push(voMenu.getValue("MENU_NO"));
        vaMenuPathNm.push(voMenu.getValue("MENU_NM"));
        psMenuId = voMenu.getValue("UP_MENU_ID");
    }
    
    var lbxMenuBarItem = null;
    
    vaMenuPathId.reverse();
    vaMenuPathNm.reverse();
    
    var vaMenuPathInfo = new cpr.utils.ObjectMap();
    vaMenuPathInfo.put("MENU_PATH_ID", vaMenuPathId);
    vaMenuPathInfo.put("MENU_PATH_NM", vaMenuPathNm);
    
    return vaMenuPathInfo;
    
}

//트리 Item을 선택해준다.
function doFocusTreeItem(psValue) {
    
    if (ValueUtil.isNull(psValue)) return;
    
    var dsAllMenu = app.lookup("dsMenuList");
    if (dsAllMenu == null) return;
    
    var voFindMenu = dsAllMenu.findFirstRow("TOP_MENU_NO == '" + psValue + "'");
    if (voFindMenu == null) return;
    
    //트리 목록 전체를 우선 접어줌
    var vcTree = app.lookup("treMenu");
    vcTree.collapseAllItems();
    
    vcTree.getItems().filter(function(item) {
        if (item.value == psValue) {
            var vsPValue = item.parentValue;
            var vaChildItem = vcTree.getChildren(item);
            var voParent = vcTree.getItemByValue(vsPValue);
            getParentMenuNode(vcTree, voParent);
            vcTree.revealItem(item);
            vcTree.selectItemByValue(item.value, false);
        }
        return false;
    });
}

function getParentMenuNode(pcTree, poTreeItem) {
    if (!poTreeItem) return;
    
    if (poTreeItem.parentValue == "root") {
        pcTree.expandItem(poTreeItem);
    } else {
        pcTree.expandItem(poTreeItem);
        getParentMenuNode(pcTree, pcTree.getItemByValue(poTreeItem.parentValue));
    }
}

/**
 * 로그인 사용자 정보를 반환합니다.
 * @param {"USER_ID" | "USER_NM"} psUserInfoType (Optional) 사용자 정보 변수(ex: USER_ID)
 * @return {String | cpr.data.DataMap} 사용자 정보
 */
function getUserInfo(psUserInfoType) {
    var dmUserInfo = app.lookup("dmUserInfo");
    if (ValueUtil.isNull(psUserInfoType)) {
        return dmUserInfo
    }
    return dmUserInfo.getValue(psUserInfoType);
}
exports.getUserInfo = getUserInfo;

/**
 * 접속시간의 타이머를 설정하는 함수입니다. mm:ss 포맷 형식의 string을 입력받으며, (00:00 ~ 59:59) 사이의 값을 제공받아야합니다.
 * @param {String} psTime 타이머가 시작될 시간
 */
function startTimer(psTime) {
    
    init();
}

function clearTime(min) { // 타이머 초기화 함수
    
    var dmTimer = app.lookup("dmTimer");
    
    dmTimer.setValue("minute", min);
    dmTimer.setValue("second", 0);
}

async function init() {
    
	// 인터넷 시간 가져오기 (UTC 기준)
	//const response = await fetch('http://worldtimeapi.org/api/ip');

	const response = await fetch('/getCurrentTime.do');
	
	console.log("response", response);
	
	const systemTime = await response.json();
	
	console.log("systemTime", systemTime);
	
	// Browser time
	const localTime = new Date().getTime();
	
	console.log("localTime", localTime);
	
	timeGap = Number(systemTime) - localTime;
	
	console.log("timeGap", timeGap);

//await fetch("http://13.124.111.141:8089/api/v1/sso/getSsoToken", {
  //credentials: "include", // 쿠키 포함
  //method: "GET",
  //headers: {
    //"Content-Type": "application/json"
  //}
//})
  //.then(res => res.json())
  //.then(data => console.log("로그인 정보:", data));
  
  //const res1 = await fetch("http://13.124.111.141:8089/api/v1/sso/getSsoToken");
  //const res1 = await fetch("https://jisblee.me/api/getCookie.do");
  
	//console.log("res1", res1);
	
	//const res11 = await res1.json();
	
	//console.log("res11", res11);
	
  //const rawDateTime = data.dateTime;

  //console.log("rawDateTime", rawDateTime);
  
  //const cleanedDateTime = rawDateTime;//String(rawDateTime).replace(/(\.\d{3})\d+/, '$1');

  //console.log("cleanedDateTime", cleanedDateTime);
  
  // API 가 제공하는 시간
  //const serverTime = new Date(data.utc_datetime);
  //const serverTime = new Date(data.datetime);
  //const serverTime = new Date(data.dateTime);
  
  //console.log("serverTime", serverTime);
  
  // 시간 차이 계산 (밀리초 단위)
  //const driftMs = localTime.getTime() - serverTime.getTime();
  //const driftSec = (driftMs / 1000).toFixed(3);

  //console.log("driftMs", driftMs);
  //console.log("driftSec", driftSec);
  
  //console.log(`🕒 브라우저 시간: ${localTime.toISOString()} (로컬 시각)`);
  //console.log(`🌐 실제 시간 (KST): ${serverTime.toISOString()}`);
  //console.log(`📏 시간 차이: ${driftMs}ms (${driftSec}초)`);
    
    //timeGap = driftSec;
    
    //latestTime = getCookie("egovLatestServerTime");
    //expireTime = getCookie("egovExpireSessionTime");
    
    //elapsedLocalTime = 0;
    //firstLocalTime = (new Date()).getTime();
    showRemaining();
    
    timer = setInterval(showRemaining, timeInterval); // 1초 간격 호출
    
    timerArr.push(timer);
}

function showRemaining() {
    
    //if (latestTime != getCookie("egovLatestServerTime")) {
        //init();
        //return;
    //}
    
    var dmTimer = app.lookup("dmTimer");
    
    //elapsedLocalTime = (new Date()).getTime() - firstLocalTime;
    
    //var timeRemaining = expireTime - latestTime - elapsedLocalTime;
    
    var timeRemaining = Number(getCookie("sessionDurationTime")) - new Date().getTime() - Number(timeGap);
    
    //console.log("sessionDurationTime", getCookie("sessionDurationTime"));
    //console.log("unix time", new Date().getTime());
    //console.log("timeRemaining", timeRemaining);
    
    if (timeRemaining < timeInterval) {
        
        for (var i = 0; i < timerArr.length; i++) {
            clearInterval(timerArr[i]);
        }
        timerArr = new Array();
        
        dmTimer.setValue("minute", 0);
        dmTimer.setValue("second", 0);
        
        //util.Control.redraw(app, ["remaining_time"]);
        
        //if (!stateExpiredTime) {
            setTimeout(function() {
                util.Msg.alert(app, "세션이 종료되었습니다.");
            }, 1000);
        //}
        
        //stateExpiredTime = true;
        
        return;
    }
    
    var timeHour = Math.floor(timeRemaining / 1000 / 60 / 60);
    var timeMin = Math.floor((timeRemaining / 1000 / 60) % 60);
    var timeSec = Math.floor((timeRemaining / 1000) % 60);
    
    dmTimer.setValue("hour", timeHour);
    dmTimer.setValue("minute", timeMin);
    dmTimer.setValue("second", timeSec);
    
    //util.Control.redraw(app, ["remaining_time"]);
    util.Control.redraw(app, ["grpUserInfo"]);
    
}

function getCookie_backup(cname) {
    var name = cname + "=";
    var decodedCookie = decodeURIComponent(document.cookie);
    var ca = decodedCookie.split(';');
    for (var i = 0; i < ca.length; i++) {
        var c = ca[i];
        while (c.charAt(0) == ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}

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

function setTimer() { // 1초 간격으로 호출할 타이머 함수 
    
    var dmTimer = app.lookup("dmTimer");
    
    //var initMinute = dmTimer.getValue("minute");  // 최초 설정할 시간(min)
    var remainSecond = dmTimer.getValue("minute") * 60 + dmTimer.getValue("second"); // 남은시간(sec)
    
    // hh : mm 으로 남은시간 표기하기 위한 변수
    //var remainMinute_ = parseInt(remainSecond / 60);
    //var remainSecond_ = remainSecond % 60;
    
    if (remainSecond > 0) {
        
        //var remaining_time = app.lookup("remaining_time");        
        //remaining_time.value = dmTimer.getValue("strTime");
        
        remainSecond--;
        
        dmTimer.setValue("minute", parseInt(remainSecond / 60));
        dmTimer.setValue("second", remainSecond % 60);
        
        //remaining_time.redraw();
        
        setTimeout(setTimer, 1000); // 1초 간격으로 재귀호출!
        //objCheckSession = setInterval(setTimer, 1000)
        
    } else {
        alert('세션이 종료되었습니다.');
        //clearTimeout(objCheckSession);
        /*세션 종료시 작동할 이벤트*/
    }
}
//출처: https://ifuwanna.tistory.com/13 [IfUwanna IT]



function init1() {
	
	var dmTimer = app.lookup("dmTimer");
	
	dmTimer.clear();
	
    util.Submit.send(app, "subSessionCheck", function(pbSuccess) {
        if (pbSuccess) {
            var second = dmTimer.getValue("second");
            if (second == 1) {
            	setTimeout(init, 1000 * 60 * 5);  // 5분 간격으로 호출
            } else {
            	alert("세션이 종료되었습니다.");
            }
        }
    });
}




/**
 * 마이페이지 등록 후 메뉴 재조회 서브미션 호출
 */
function doMenuList() {
    
    util.Submit.send(app, "subMenuList", function() {
        util.Control.redraw(app, "treMenu");
    });
}
exports.doMenuList = doMenuList;

/**
 * 컨텐츠 영역 (MDIFolder)를 확대합니다.
 */
function zoomInContent() {
    
    util.Control.updateConstraint(app, "mdiCn", null, {
        top: "0px",
        left: "0px",
        right: "0px",
        bottom: "0px"
    });
    app.lookup("grpFooter").visible = false;
    
    app.lookup("btnZoom").style.addClass("cl-selected");
}

/**
 * 컨텐츠 영역 (MDIFolder)를 축소합니다.
 */
function zoomOutConent() {
    var voHeaderActualRect = app.lookup("grpHeader").getActualRect();
    
    util.Control.updateConstraint(app, "mdiCn", null, {
        top: voHeaderActualRect.height + 10 + "px",
        left: voHeaderActualRect.left + 10 + "px",
        bottom: "40px",
        right: "10px"
    });
    app.lookup("grpFooter").visible = true;
    app.lookup("btnZoom").style.removeClass("cl-selected");
}

/**
 * 사용자 최상위 업무에 따른 대시보드 선택 
 * @param {Number} pnTaskWorkCd 단위 시스템 업무별 메뉴 코드
 */
function loadDashBoard(pnTaskWorkCd) {
    
    var vcEmbDash = app.lookup("embDashBoard");
    var voDsTaskWorkDbList = app.lookup("dsTaskWorkDbList");
    var voTargetAppId = voDsTaskWorkDbList.findFirstRow("CMMNS_CD_VALUE == '" + pnTaskWorkCd + "'");
    var vsTargetAppId = "app/com/main/dashBoard/mainDashBoard"; // 기본
    
    if (voTargetAppId) {
        var vsAppIdVal = voTargetAppId.getValue("CMMNS_CD_VALUE_NM");
        
        if (!ValueUtil.isNull(vsAppIdVal)) {
            if (vsAppIdVal.indexOf(".clx") != -1) {
                vsTargetAppId = vsAppIdVal.substring(0, vsAppIdVal.lastIndexOf(".clx"));
            } else {
                vsTargetAppId = vsAppIdVal;
            }
        }
    }
    // 그룹권한 적용에 따른 경찰청, 교육부 메인화면 변경    
    var groupAuthrt = app.lookup("dmUserInfo").getValue("GROUP_AUTHRT_SE_CD");
    if(groupAuthrt.substr(0,1) == "4"){ // 경찰청 권한      
        vsTargetAppId =  "app/com/main/dashBoard/policeDashBoard";
    } else if (groupAuthrt.substr(0,1) == "5") { // 교육부 권한
        vsTargetAppId =  "app/com/main/dashBoard/eduDashBoard";
    }
    cpr.core.App.load(vsTargetAppId, function(loadedApp) {
        if (loadedApp) {
            
            vcEmbDash.app = loadedApp;
            // 화면 최소 크기를 지정합니다.(스크린 기준크기 1280 + 10px) 
            vcEmbDash.app.setPreferredSize(1200, 820);
            util.AppStack.push(vsTargetAppId);
            
            if (vcEmbDash.hasAppMethod("reload")) {
                vcEmbDash.callAppMethod("reload", getSelectSysCd());
            }
        }
    });
}

/**
 * 메인 대시보드 클릭시 동작
 */
function clickDashBoard() {
    
    var btnDfItem = app.lookup("btnDfItem");
    
    /* 메인 타이틀로 변경 */
    if (!mbSelectHome) {
        //app.lookup("grpTreeMenu").visible = false;
        /* 외부링크 연결 동작(기능정의 불가로 표시x)*/
        //app.lookup("grpQuickOpen").visible = true;
        app.lookup("nvbMgMenu").clearSelection();
        mbSelectHome = true;
    }
    
    /* 디폴트 탭 아이템 선택 스타일 설정 */
    var vbSelcted = btnDfItem.style.hasClass("cl-selected");
    if (vbSelcted == false) {
        btnDfItem.style.addClass("cl-selected");
    }
    
    /* 디폴트 탭 아이템 선택 (숨겨진 탭 아이템 선택) */
    var vcMdiCn = app.lookup("mdiCn");
    vcMdiCn.setSelectedTabItem(vcMdiCn.getTabItems()[0], false);
    
    /* 새로고침 버튼 활성화*/
    app.lookup("btnRefresh").visible = true;
}
exports.clickDashBoard = clickDashBoard;

/**
 * 현재 선택된 최상위 시스템 코드의 메뉴번호, 업무구분번호를 반환합니다.
 */
function getSelectSysCd() {
    var menuNo = app.lookup("cmbUserWork").value;
    
    var findRow = app.lookup("dsMenuList").findFirstRow("MENU_NO =='" + menuNo + "'");
    var untTaskwkSeCd;
    if (findRow) {
        untTaskwkSeCd = findRow.getValue("UNT_TASKWK_SE_CD");
    }
    
    var returnVal = {
        MENU_NO: menuNo,
        UNT_TASKWK_SE_CD: untTaskwkSeCd
    }
    return returnVal
}
exports.getSelectSysCd = getSelectSysCd;

function checkNewWarning() {
    getDangerLastArticleNo();
}

function getDangerLastArticleNo() {
    util.Submit.send(app, "subNewArticleCheck", function(pbSuccess) {
        if (pbSuccess) {
            // 'LASTARTICLENO'
            var dmDangerLastArticle = app.lookup("dmDangerLastArticle");
            var lastArticleNo = dmDangerLastArticle.getValue("LASTARTICLENO");
            var sessionLastArticalNo = sessionStorage.getItem("last-artical-no");
            if (sessionLastArticalNo == null) {
                if (lastArticleNo == null) {
                    lastArticleNo = 0;
                }
                sessionStorage.setItem("last-artical-no", lastArticleNo);
            } else {
                if (sessionLastArticalNo < lastArticleNo) {
                    sessionStorage.setItem("last-artical-no", lastArticleNo);
                    if (confirm("새로운 위기사례글이 있습니다.\n확인하러 가시겠습니까?")) {
                        util.openMainMenu(app, "app/couns/constt/bbsonm/bbsonmList", "실시간 위기사례", null);
                    }
                }
            }
        }
    });
}

/**
 * 기관권한 활성화 여부
 * 
 * @param {String} psUntTaskwkCd    단위업무구분코드
 */
function checkInstAuth(psUntTaskwkCd) {
    // U01 ~ U11 이외에 시스템관리자가 사용하는 업무는 비활성화 처리
    //20230830 - 포탈권한도 비활성화 처리
    if (psUntTaskwkCd == "ETC" || psUntTaskwkCd == "U14" || psUntTaskwkCd == "U15" || psUntTaskwkCd == "U99" || psUntTaskwkCd == "U16") {
        return false;
    }
    
    return true;
}

/**
 * 업데이트 수행
 * 
 * @param psType - 요청 유형
 * @param pfCallback - 서브미션 통신 후 콜백 함수 (Optional)
 */
function doUpdate(psType, pfCallback) {
    if (psType = "INST_AUTH_SESSION") {
        // 기관 권한 세션 업데이트 서브미션 호출
        util.Submit.send(app, "subSetInstAuth", function(pbSuccess){
            if (typeof pfCallback == "function") {
                pfCallback(pbSuccess);
            }
        });
    }
}

/**
 * 로그인 사용자의 선택한 기관 권한 정보를 반환합니다.
 * 
 * @param {"INST_NO" | "INST_NM"} psKey (Optional) 기관 권한 정보 Key (ex: INST_NO)
 * @return {String | Number | cpr.data.DataMap} 선택한 기관 권한 정보
 */
function getInstAuthInfo(psKey) {
    var _dmInstAuthInfo = app.lookup("dmInstAuthInfo");
    if (ValueUtil.isNull(psKey)) {
        return _dmInstAuthInfo;
    }
    return _dmInstAuthInfo.getValue(psKey);
}
exports.getInstAuthInfo = getInstAuthInfo;

/**
 * 열려있는 전체 탭 닫기 (Home 버튼 제외)
 */
function closeAllTab() {
    ///** @type cpr.controls.MDIFolder */
    /*
    var mdiCn = app.lookup("mdiCn");
    
    // 첫번째 탭 고정
    //comMdiClose.setFixedItem();
    
    // 전체닫기 모듈적용
    //comMdiClose.closeTabAll("cmbLayout", "1");
    
    // 전체닫기 (Home 버튼 제외)
    var tabItems = mdiCn.getTabItems();
    for (var i = tabItems.length - 1; i > 0; i--) {
        mdiCn.removeTabItem(tabItems[i]);
    }
    
    // 분할 아이콘 초기화
    //var voItem = app.lookup("cmbLayout").getItem(0);
    //app.lookup("cmbLayout").selectItem(voItem);
    
    mdiCn.setSelectedTabItem(tabItems[0]);
    */
    
    
    /** @type cpr.controls.MDIFolder */
    var vcMdiCn = app.lookup("mdiCn");
    
    // 첫번째 탭 고정
    comMdiClose.setFixedItem();
    
    closeAction = "x";
    
    // 전체닫기 모듈적용
    comMdiClose.closeTabAll("cmbLayout", false);
    
    // 분할 아이콘 초기화
    var voItem = app.lookup("cmbLayout").getItem(0);
    app.lookup("cmbLayout").selectItem(voItem);
    
}

/************************************************
 * 이벤트
 ************************************************/

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit( /* cpr.events.CEvent */ e) {
    
    // left 메뉴 숨기기 토글박스 localStorage 적용
    var vbIsToggle = localStorage.getItem("isToggle");
    
    if (vbIsToggle) {
        expandSideMenu();
        
        if (!app.lookup("btnToggle").style.hasClass("cl-selected")) {
            app.lookup("btnToggle").style.addClass("cl-selected");
        }
    }
    
    // 전역변수 설정 (단위업무 선택 Layout)
    mcUntTaskwkGrpLayout = app.lookup("grpUserSysCd").getLayout();
        
    //if (location.href.indexOf("youthsafety.go.kr") > -1) {  // pre, gov 에서만 적용함.
        
        //var locArr = location.href.split("/");
        //var contextPath = "";
        //if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
            //contextPath = "/" + locArr[3];
        //}

        /*

        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/KDepense7/js/kos-ng.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/KDepense7/js/kos-ng.config.js")
            .then(function(input){   
        cpr.core.ResourceLoader.loadScript(contextPath + "/js/egovframework/jquery-3.5.1.min.js")
            .then(function(input){        
        cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/jquery-ui.min.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/jquery.blockUI.js")
            .then(function(input){        
        cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/ML_Config.js")
            .then(function(input){        
        });
        });
        });
        });
        });     
        });        
        
        */
            
    //}

    
    if (location.href.indexOf("youthsafety.go.kr") > -1) {  // pre, gov 에서만 적용함.
        
        var locArr = location.href.split("/");
        var contextPath = "";
        if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
            contextPath = "/" + locArr[3];
        }
        
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/KDepense7/js/kos-ng.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/KDepense7/js/kos-ng.config.js")
            .then(function(input){   
        cpr.core.ResourceLoader.loadScript(contextPath + "/js/egovframework/jquery-3.5.1.min.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/json2.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_exproto.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_install.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_daemon.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/jquery-ui.min.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/jquery.blockUI.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/nxweb_config.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/TouchEnNxWeb_Interface.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/TouchEnNxWeb.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/ML_Config.js")
            .then(function(input){
        cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_loader.js")
            .then(function(input){
                start();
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
        });
        });
        });
    
    }

}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    //뒤로가기 기능적용을 위한 앱스텍 적용
    var vcMdi = app.lookup("mdiCn");
    util.AppStack.start(vcMdi);
    
    // 세션 시간 체크 초기화 적용
    init();
    
    // 화면분할 모듈 적용
    comDiv = comDivideScr(app, vcMdi);
    comMdiClose = mdiTabClose(app, comDiv);
    
    // 단위업무 선택전 기관권한 콤보박스 숨김처리
    mcUntTaskwkGrpLayout.setRowVisible(1, false);
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmUserInfo = app.lookup("dmUserInfo");
            var profile = dmUserInfo.getValue("PROFILE");

            if (profile == "real1" || profile == "real2") {
                cpr.core.Platform.INSTANCE.setDocumentTitle("청소년안전망시스템");
            } else {
                cpr.core.Platform.INSTANCE.setDocumentTitle("청소년안전망시스템 " + profile);
            }
            
            var dsMenuList = app.lookup("dsMenuList");
                
            // gov 일시적으로 메뉴 제한
            var govFlag = getCookie("govFlag");
            
            if (govFlag == "0") {
                
                for (var i = dsMenuList.getRowCount() - 1; i >= 0; i--) {
                    
                    var menu = dsMenuList.getRowData(i);
                    
                    if (menu["TOP_MENU_ID"] == "2188" // 지자체청소년안전망 (U01)
                        || menu["TOP_MENU_ID"] == "128"  // 청소년상담복지센터 (U02)
                        || menu["TOP_MENU_ID"] == "145"  // 학교밖청소년지원센터 (U03)
                        || menu["TOP_MENU_ID"] == "146"  // 청소년쉼터 (U04)
                        || menu["TOP_MENU_ID"] == "147"  // 청소년자립지원관 (U05)
                        || menu["TOP_MENU_ID"] == "148"  // 청소년회복지원시설 (U06)
                        ) {
                            //console.log("menu", menu);
                        dsMenuList.deleteRow(i);
                    }
                }
                
                dsMenuList.commit();
            }
            
            var dmUserInfo = app.lookup("dmUserInfo");
            var profile = dmUserInfo.getValue("PROFILE");
            //console.log("profile", profile);
            
            if (profile == "pre") {
                /*
                for (var i = dsMenuList.getRowCount() - 1; i >= 0; i--) {
                    
                    var menu = dsMenuList.getRowData(i);
                    
                    if (menu["TOP_MENU_ID"] == 1 && menu["MENU_NO"] == 4803) {
                        dsMenuList.deleteRow(i);
                        break;
                    }
                }
                dsMenuList.commit();
                */
            }
            
            app.lookup("dvLeftMenu").refresh();
            app.lookup("dvTopMenu").refresh();
            app.lookup("dvRootMenu").refresh();
            app.lookup("dvLoginMenu").refresh();
            // gov 일시적으로 메뉴 제한
            
            
            var btn1 = app.lookup("btn1");
            // "시스템 문의 사항" 버튼이 gov 에서는 안보이게 함.
            if (profile == "real1" || profile == "real2") {
                btn1.visible = true;
            } else {
                btn1.visible = false;
            }
            
            
            //var dsLayout = app.lookup("dsLayout");
            //var dsLayoutData = dsLayout.getRowDataRanged();
            //console.log("dsLayoutData", dsLayoutData);
            
            var dmUserInfo = app.lookup("dmUserInfo");
            
            /* 사용자 최상위 업무 시스템에 따른 메인 화면 셋팅 */
            var vsTopMenuNo = dmUserInfo.getValue("TOP_MENU_NO");
            
            /**@type Array*/
            var vaTopMenuNo = vsTopMenuNo == null ? "" : vsTopMenuNo.split(",");
            
            var vnUntTaskWkCd = app.lookup("cmbUserWork").getItem(0) ? app.lookup("cmbUserWork").getItem(0).value : "1"; //기본 1(마이페이지)
            
            // 좌측 업무시스템 콤보 적용 (내부에서 메인화면 대시보드 적용)
            app.lookup("cmbUserWork").selectItemByValue(vnUntTaskWkCd);
            
            var optUserName = app.lookup("optUserName");
            var btnLogOut = app.lookup("btnLogOut");
            
            if (dmUserInfo.getValue("USER_ID") != null && dmUserInfo.getValue("USER_ID") != "") {
                
                optUserName.value = dmUserInfo.getValue("USER_NM");
                
                //사용자명
                util.Control.setValue(app, "optUserName", optUserName.value);
                
                // U11 청소년상담 일경우 30초마다 신규 글체크
                if (dmUserInfo.getValue("UNT_TASKWK_SE_CD") == "U11") {
                    getDangerLastArticleNo();
                    setInterval(checkNewWarning, 30000);
                }
            } else {
                btnLogOut.value = "로그인";
                btnLogOut.style.addClass("time-extension");
                
                var dmTimer = app.lookup("dmTimer");
                dmTimer.setValue("strTime", "00:00");
                
                //사용자명
                util.Control.setValue(app, "optUserName", "");
            }
            
            // 개발, 로컬 서버 식별을 위한 logo 디자인 변경(dmUserInfo PROFILE값에 따라 적용)
            var vsProfile = util.DataMap.getValue(app, "dmUserInfo", "PROFILE");
            
            if(vsProfile.indexOf("real") == -1){
                app.lookup("asideLogo").style.addClass("dev");
            }
            
            
        }
    });
    
    /* 메인 파츠 다시 그리기 요청 */
    util.Control.redraw(app, ["grpHeader", "grpAside"]);
    
    util.Submit.send(app, "subPopup", function(pbSuccess) {
        if (pbSuccess) {
            var dsPopupList = app.lookup("dsPopupList");
            if (dsPopupList != null && dsPopupList.getRowCount() > 0) {
                for (var i = 0; i < dsPopupList.getRowCount(); i++) {
                    
                    var dmData = dsPopupList.getRowData(i);
                    
                    var c = getCookie("noPopup_" + dmData["POPUP_NO"]);
                    if (c != null && c == "1") {
                        continue;
                    }
                    
                    var popupName = "공지사항"; //dmData["POPUP_NM"];
                    var width = dmData["POPUP_WDTH_SIZEA_SZ"];
                    var height = dmData["POPUP_VRTICL_SIZEA_SZ"];
                    
                    var initValue = {
                        rowData: dmData
                    };
                    
                    util.Dialog.open(app, "app/itgcms/syscmmn/noticePopup/NoticePopupView", popupName, width, height, function( /*cpr.events.CUIEvent*/ e) {
                        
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
                            
                        }
                        
                    }, initValue);
                }
            }
        }
    });
    
    // 개인정보 처리방침 재동의 구하기, 비밀번호 변경 주기에 비밀번호 변경하기
    util.Submit.send(app, "subCheckSchedule", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmSchedule = app.lookup("dmSchedule");
            
            var initValue = null;
            
            // 개인정보 처리방침 재동의 구하기
            if (dmSchedule.getValue("privacyReConsent") == "Y") {
                util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberSecondConsent3", "개인정보 처리방침 재동의", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
                    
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
                        
                    }
                    
                }, initValue);
            }
            
            // 비밀번호 변경 주기에 비밀번호 변경하기
            if (dmSchedule.getValue("changePassword") == "Y") {
                util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/ProposePasswordChange", "비밀번호 변경", 600, 500, function( /*cpr.events.CUIEvent*/ e) {
                    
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
                        
                    }
                    
                }, initValue);
            }
            
        }
    });
    
}

/*
 * 버튼(btnDfItem)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDfItemClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnDfItem = e.control;
    
    clickDashBoard();
}

/*
 * 그룹에서 mouseenter 이벤트 발생 시 호출.
 * 마우스 포인터가 컨트롤 위에 진입할 때 발생하는 이벤트.
 */
function onGrpAsideMouseenter( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Container
     */
    var grpAside = e.control;
    var vcBtnToggle = app.lookup("btnToggle");
    
    if (vcBtnToggle.style.hasClass("cl-selected")) return;
    
    expandSideMenu();
}

/*
 * 그룹에서 mouseleave 이벤트 발생 시 호출.
 * 사용자가 컨트롤 및 컨트롤의 자식 영역 바깥으로 마우스 포인터를 이동할 때 발생하는 이벤트.
 */
function onGrpAsideMouseleave( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Container
     */
    var grpAside = e.control;
    var vcBtnToggle = app.lookup("btnToggle");
    
    if (vcBtnToggle.style.hasClass("cl-selected")) return;
    
    collapseSideMenu();
}

/*
 * MDI 폴더에서 before-selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택하기 전 발생하는 이벤트. 다음 이벤트로 select 이벤트를 발생합니다.
 */
function onMdiCnBeforeSelectionChange(e) {
    var mdiCn = e.control;
    
    //** @type cpr.controls.EmbeddedApp */
    //var EmbeddedApp = e.newSelection.content;
    
    //var voEmbAppIns = EmbeddedApp.getEmbeddedAppInstance();
    
    // 이미 오픈되어 앱인스턴스를 가지고 있을 경우에만 재조회 동작
    // 조회버튼 보유여부는 공통함수에서 처리함     
    //if (voEmbAppIns) {
        
        // _autoSearch 속성은 appHeader 컴포넌트에서 직접 지정함
        //var vsAutoSearch = voEmbAppIns.getAppProperty("_autoSearch");
        
        //if (vsAutoSearch == "N") return;
        //util.ComUdcBtn.dispatchEvent(voEmbAppIns, "btnSearch", "click");
    //}
    
}

/*
 * MDI 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onMdiCnSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.MDIFolder
     */
    var mdiCn = e.control;
    
    var treMenu = app.lookup("treMenu");
    /** @type cpr.controls.EmbeddedApp */
    var EmbeddedApp = e.newSelection.content;
    
    // 대시보드 아이콘 select 스타일 제거
    var btnDfItem = app.lookup("btnDfItem");
    if (btnDfItem.style.hasClass("cl-selected")) {
        btnDfItem.style.removeClass("cl-selected");
    }
    
    // 새로고침 버튼 숨김
    var btnRefresh = app.lookup("btnRefresh");
    
    if (btnRefresh.visible) {
        btnRefresh.visible = false;
    }
    
    //console.log("__menuInfo", e.newSelection.userAttr("__menuInfo"));
    
    if (e.newSelection.userAttr("__menuInfo")) {
        var menuInfo = JSON.parse(e.newSelection.userAttr("__menuInfo"));
        //console.log("menuInfo", menuInfo);
        addMenuAuth(menuInfo["MENU_NO"]);
    
    } else {
        // 메뉴가 없을 때는 (모든 탭 닫기 같은 경우) 모든 권한을 준다.
        var dmUserInfo = app.lookup("dmUserInfo");
        
        dmUserInfo.setValue("INQ_BUTTON_USE_YN", "Y");
        dmUserInfo.setValue("DTL_INQ_BUTTON_USE_YN", "Y");
        dmUserInfo.setValue("INITL_BUTTON_USE_YN", "Y");
        dmUserInfo.setValue("REG_BUTTON_USE_YN", "Y");
        dmUserInfo.setValue("MDFCN_BUTTON_USE_YN", "Y");
        dmUserInfo.setValue("DEL_BUTTON_USE_YN", "Y");
        dmUserInfo.setValue("MNG_BUTTON_USE_YN", "Y");
    }
    
    
    
    
    /** @type cpr.controls.EmbeddedApp */
    var EmbeddedApp = e.newSelection.content;
    
    var voEmbAppIns = EmbeddedApp ? EmbeddedApp.getEmbeddedAppInstance() : null;
    
    // 이미 오픈되어 앱인스턴스를 가지고 있을 경우에만 재조회 동작
    // 조회버튼 보유여부는 공통함수에서 처리함     
    if (voEmbAppIns) {
        
        // _autoSearch 속성은 appHeader 컴포넌트에서 직접 지정함
        var vsAutoSearch = voEmbAppIns.getAppProperty("_autoSearch");
        
        if (vsAutoSearch == "N") return;
        util.ComUdcBtn.dispatchEvent(voEmbAppIns, "btnSearch", "click");
    }
    
}

/*
 * MDI 폴더에서 close 이벤트 발생 시 호출.
 * 탭 아이템을 닫을 때 발생하는 이벤트이며, 사용자가 취소할 수 있습니다.
 */
function onMdiCnClose( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type cpr.controls.MDIFolder
     */
    var mdiCn = e.control;
    var item = e.content;
    
    var menuInfo = JSON.parse(item.userAttr("__menuInfo"));
    if (item && item.content) {
        
        var vcItemApp = item.content.getEmbeddedAppInstance();
        
        // mdi 닫기시 처리로직 개선예정
        //        if (util.isAppModified(vcItemApp, "CRM")) {
        //            e.preventDefault();
        //            return false;
        //        }
        item.content.removeAllUserAttr();
        item.content.removeAllEventListeners();
    }
    
    /* 첫 아이템을 제외한 나머지 탭 아이템이 닫혔을 때 첫 아이템 선택 */
    var vaLastTabItems = _.reject(mdiCn.getTabItems(), function(each) {
        return each == item;
    });
    
    if (vaLastTabItems.length > 1) {
        
        if (closeAction != "x") {
            mdiCn.setSelectedTabItem(vaLastTabItems[vaLastTabItems.length - 1]);
        }
        
    } else {
        
        mdiCn.setSelectedTabItem(vaLastTabItems[0]);
        
        var btnDfItem = app.lookup("btnDfItem");
        btnDfItem.style.addClass("cl-selected");
        
        closeAction = "o";
    }
    
    // 아이템 닫기시 앱스텍도 동시제거
    util.AppStack.pop(menuInfo["URL_ADDR"], menuInfo);
}

/*
 * 트리에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onTreMenuItemClick( /* cpr.events.CItemEvent */ e) {
    /** 
     * @type cpr.controls.Tree
     */
    var treMenu = e.control;
    
    var vcMenuItem = e.item;
    
    if (ValueUtil.isNull(vcMenuItem)) return;
    
    toggleMenuItem(vcMenuItem);
    openMenuItem(vcMenuItem);
}

/*
 * 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    /** @type cpr.controls.MDIFolder */
    var vcMdiCn = app.lookup("mdiCn");
    
    // 첫번째 탭 고정
    comMdiClose.setFixedItem();
    
    closeAction = "x";
    
    // 전체닫기 모듈적용
    comMdiClose.closeTabAll("cmbLayout");
    
    // 분할 아이콘 초기화
    var voItem = app.lookup("cmbLayout").getItem(0);
    app.lookup("cmbLayout").selectItem(voItem);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbLayoutSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbLayout = e.control;
    
    comMdiClose.getTabList(cmbLayout, "divide");
}

//어플리케이션 설정정보 반환
//exports.getAppConfig = function() {
//    return app.lookup("dmGlobalConfig");
//}
exports.getMenuPath = getMenuPath;

exports.doMenuPath = function(psMenuId) {
    expandSideMenu();
    doFocusTreeItem(psMenuId);
}

exports.getMenuKey = function(psMenuId) {
    
    var dsAllMenu = app.lookup("dsMenuList");
    if (!ValueUtil.isNull(psMenuId)) {
        var voRow = dsAllMenu.findFirstRow("MENU_NO == '" + psMenuId + "'");
        
        if (voRow == null) {
            return "";
        } else {
            return voRow.getValue("MENU_NO");
        }
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbUserWorkSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    console.log("=== onCmbUserWorkSelectionChange");
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbUserWork = e.control;
    
    var dmTopMenu = app.lookup("dmTopMenu");
    var untTaskwk = dmTopMenu.getValue("UNT_TASKWK");
    console.log("선택된 단위업무구분코드: " + untTaskwk);
    
    // 2023-02-22 (Myeong.Jae.Cheol) : 여성가족부, 중앙관리기관은 기관 권한 체크 무시
    // 2023-03-16 (Myeong.Jae.Cheol) : 여성가족부, 중앙관리기관(한국청소년상담복지개발원),
    // 단위업무 U01 (지자체청소년안전망) 이면서 기관유형 (5, 8) : 도청,군청,시청,구청은 기관 권한 체크 무시
    var vbEnabledInstAuth = true;
    
    var vsInstNm = getUserInfo("INST_NM");
    var vsUntTaskwkSeCd = getUserInfo("UNT_TASKWK_SE_CD");
    var vsInstTypeSeCd = getUserInfo("INST_TYPE_SE_CD");
    
    // 기관권한 가능 여부 (해당 단위업무의 기관권한 체크)
    var vbHasInstAuth = false;
    
    // 기관권한 체크 무시 flag (여성가족부, 중앙관리기관은 멀티 기관 권한을 가질수 없음!)
    var vsIgnoreInstAuthCheck = "";
    
    if (checkInstAuth(untTaskwk)) {
        // 기관 권한 체크 파라미터 설정
        util.DataMap.setValue(app, "dmInstAuthParam", "UNT_TASKWK_SE_CD", untTaskwk);
        
        // 기관 권한 체크 서브미션 호출
        util.Submit.send(app, "subCheckInstAuth", function(pbSuccess){
            if (pbSuccess) {
                var subCheckInstAuth = app.lookup("subCheckInstAuth");
                var resultYn = subCheckInstAuth.getMetadata("RESULT_OK");
                var resultMsg = "";
                if (resultYn == "N") {
                    resultMsg = subCheckInstAuth.getMetadata("RESULT_MSG");
                    util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                        // 이전 값으로 롤백
                        cmbUserWork.selectItemByValue(e.oldSelection[0].value);
                        vbHasInstAuth = false;    
                    });
                } else {
                    vsIgnoreInstAuthCheck = subCheckInstAuth.getMetadata("IGNORE_CHECK");
                    if (!vsIgnoreInstAuthCheck) vsIgnoreInstAuthCheck = "";
                    
                    vbHasInstAuth = true;
                }
                
                // 기관권한 요청 파라미터 초기화
                util.DataMap.reset(app, "dmInstAuthParam");
            }
        });
    } else {
        // 업무공통, 기관관리, 시스템관리, 마이페이지 등...
        vbHasInstAuth = true;
        vbEnabledInstAuth = false;
        
        // 기관권한 콤보박스 숨김
        mcUntTaskwkGrpLayout.setRowVisible(1, false);
        
        // 기관권한 콤보박스 초기화
        util.Control.reset(app, "cmbUserInst");
        
        // 단위업무 및 기관권한 콤보 갱신
        util.Control.redraw(app, "grpUserSysCd");
    }
    
    console.log("기관권한 체크 무시 flag: " + vsIgnoreInstAuthCheck);
    
    var vcTreMenu = app.lookup("treMenu");
    
    // 트리 메뉴 접기 
    vcTreMenu.collapseAllItems();
    // 트리 메뉴 selection-clear
    vcTreMenu.clearSelection();
    
    console.log("기관권한 가능 여부: " + vbHasInstAuth);
    if (!vbHasInstAuth) return false;
    
    /**@type cpr.data.DataView*/
    var voDvTopMenu = app.lookup("dvTopMenu");
    var vsUpMenuId = app.lookup("cmbUserWork").value;
    
    //voDvTopMenu.setFilter("UP_MENU_ID == '" + vsUpMenuId + "' && MENU_LEVELA_NO =='2'");
    voDvTopMenu.setFilter("MENU_LEVELA_NO == '2'");
    
    console.log("voDvTopMenu", voDvTopMenu.getRowDataRanged());
    
    var vcGrpMenuWrap = app.lookup("grpMenuWrap");
    var vcGrpTreeMenu = app.lookup("grpTreeMenu");
    
    /* 외부링크 연결 동작(기능정의 불가로 표시x)*/
    //var vcGrpQuickOpen = app.lookup("grpQuickOpen");
    
    if (!mbSelectHome) {
        //vcGrpTreeMenu.visible = false;
        //vcGrpQuickOpen.visible = true;
        mbSelectHome = true;
    }
    
    if (!e.newSelection[0]) return;
    
    // 꿈드림 시연을 위한샘플 코드 작성(요청자 : 최재석 PL)
    // 로그인 사용자에따라 메인대시보드 변경
    var vsUserId = util.DataMap.getValue(app, "dmUserInfo", "USER_ID");
    var vcEmbDash = app.lookup("embDashBoard");
    
    var vsRightsList = util.DataMap.getValue(app, "dmUserInfo", "RIGHTS_LIST");
    var groupAuthrt  = util.DataMap.getValue(app, "dmUserInfo", "GROUP_AUTHRT_SE_CD"); // 그룹권한코드
    // 그룹권한 적용에 따른 경찰청 메인화면 로직 변경
    //if (vsUserId == "superpolice" || vsUserId == "police001" || vsUserId == "police002"
    //     || vsUserId == "stest031" || vsUserId == "stest032") {
    if (groupAuthrt) {
    if(groupAuthrt.substr(0,1) == "4"){             
        cpr.core.App.load("app/com/main/dashBoard/policeDashBoard", function(loadedApp) {
            if (loadedApp) {
                vcEmbDash.app = loadedApp;
                util.AppStack.push("app/com/main/dashBoard/policeDashBoard");
            }
        });
    // 그룹권한 적용에 따른 교육부 메인화면 로직 변경    
    } //else if (vsUserId == "superedu" || vsUserId == "edu001" || vsUserId == "stest033") {
    else if (groupAuthrt.substr(0,1) == "5") {
        cpr.core.App.load("app/com/main/dashBoard/eduDashBoard", function(loadedApp) {
            if (loadedApp) {
                vcEmbDash.app = loadedApp;
                util.AppStack.push("app/com/main/dashBoard/eduDashBoard");
            }
        });
    } else if (vsUpMenuId != 1) { // 마이 페이지인 경우 제외
        // 업무에 따라 메인 대시보드 변경
        loadDashBoard(vsUpMenuId);
    }
    }
    //    // 기존 소스    
    //    if(vsUpMenuId != 1){ // 마이 페이지인 경우 제외
    //        // 업무에 따라 메인 대시보드 변경
    //        loadDashBoard(vsUpMenuId);
    //    }
    
    var vcNvbMgMenu = app.lookup("nvbMgMenu");
    
    // 시스템 전환시 첫번째 네비게이션 메뉴 오픈
    if (vcNvbMgMenu.getItemCount() > 0) {
        
        vcNvbMgMenu.selectItem(0);
    }
    
    util.Control.redraw(app, ["grpHeader", "grpMenuWrap"]);
    
    if (vbEnabledInstAuth) {
        // 기관권한 요청 파라미터 설정
        util.DataMap.setValue(app, "dmInstAuthParam", "DS_NAME", "dsInstAuthList");
        util.DataMap.setValue(app, "dmInstAuthParam", "UNT_TASKWK_SE_CD", untTaskwk);
        
        // 기관권한 목록 조회 가능여부
        var vbGetInstAuthList;
        if (vsIgnoreInstAuthCheck == "1") {
            vbGetInstAuthList = false;
            
            // 기관권한 콤보박스 숨김
            mcUntTaskwkGrpLayout.setRowVisible(1, false);
            
            // 기관권한 콤보박스 초기화
            util.Control.reset(app, "cmbUserInst");
            
            // 단위업무 및 기관권한 콤보 갱신
            util.Control.redraw(app, "grpUserSysCd");
            
        } else {
            vbGetInstAuthList = true;
        }
        
        console.log("기관권한 목록 조회 가능여부 = " + vbGetInstAuthList);
        
        if (vbGetInstAuthList) {
            // 기관권한 목록 조회 서브미션 호출
            util.Submit.send(app, "subInstAuthList", function(pbSuccess) {
                if (pbSuccess) {
                    // 2023-02-21 (Myeong.Jae.Cheol) : 사용자별 기관 권한 콤보박스 설정
                    var vnInstAuthRowCnt = util.DataSet.getRowCount(app, "dsInstAuthList");
                    console.log("기관권한 갯수: " + vnInstAuthRowCnt);
                                
                    // 해당 단위업무의 기관 권한이 없으면 콤보박스 숨김 처리
                    if (vnInstAuthRowCnt == 0) {
                        // 기관권한 콤보박스 숨김
                        mcUntTaskwkGrpLayout.setRowVisible(1, false);
                        
                        // 기관권한 콤보박스 초기화
                        util.Control.reset(app, "cmbUserInst");
                        
                        // 단위업무 및 기관권한 콤보 갱신
                        util.Control.redraw(app, "grpUserSysCd");
                    } else {
                        // 기관 권한이 1개 밖에 없으면 기관 권한 콤보박스 숨김처리
                        if (vnInstAuthRowCnt == 1) {
                            mcUntTaskwkGrpLayout.setRowVisible(1, false);
                        } else {
                            mcUntTaskwkGrpLayout.setRowVisible(1, true);
                        }
                        
                        // 첫번째 로우 선택
                        var dsInstAuthList = app.lookup("dsInstAuthList");
                        
                        /** @type cpr.data.IDataRow */
                        var voInstAuthInfo = dsInstAuthList.getRow(0);
                        util.Control.setValue(app, "cmbUserInst", voInstAuthInfo.getValue("INST_NO"));
                        
                        // 강제 selection-change 이벤트 발생
                        util.Control.dispatchEvent(app, "cmbUserInst", "selection-change");
                        
                        // 단위업무 및 기관권한 콤보 갱신
                        util.Control.redraw(app, "grpUserSysCd");
                    }
                }
            });
        }
    }
    
    // 열려 있는 탭 전부 닫기
    closeAllTab();
    
    /* 디폴트 탭 아이템 선택 스타일 설정 */
    var vcBtnDfItem = app.lookup("btnDfItem");
    var vbSelcted = vcBtnDfItem.style.hasClass("cl-selected");
    if (vbSelcted == false) {
        vcBtnDfItem.style.addClass("cl-selected");
    }
}

/*
 * 네비게이션 바에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onNvbMgMenuItemClick( /* cpr.events.CItemEvent */ e) {
    
    var vcMenuItem = e.item;
    var vcBtnToggle = app.lookup("btnToggle");
    
    if (ValueUtil.isNull(vcMenuItem)) return;
    
    if (!vcBtnToggle.style.hasClass("cl-selected")) {
        vcBtnToggle.click();
    }
    
    toggleMenuItem(vcMenuItem);
    openMenuItem(vcMenuItem);
}

/*
 * 버튼(btnRefresh)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRefreshClick( /* cpr.events.CMouseEvent */ e) {
    
    /* 현재 선택되어 있는 화면을 새로고침 합니다. */
    var vcMdiCn = app.lookup("mdiCn");
    
    var vcSelectedTabItem = vcMdiCn.getSelectedTabItem();
    var vcItemCn = vcSelectedTabItem.content;
    
    if (vcItemCn instanceof cpr.controls.EmbeddedApp) {
        
        var vsAppId = vcItemCn.app.id;
        vcItemCn.app = null;
        cpr.core.App.load(vsAppId, function(loadedApp) {
            vcItemCn.app = loadedApp;
            vcItemCn.redraw();
        });
    }
}

/*
 * 버튼(btnZoom)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnZoomClick( /* cpr.events.CMouseEvent */ e) {
    /**@type cpr.controls.Button*/
    var btnZoom = e.control;
    
    var floatCtrl = null;
    app.getContainer().getChildren().forEach(function(/*cpr.controls.Container*/ each) {
        if (each.id == "grpFloat") {
            if (each.isFloated()) {
                floatCtrl = each;
            }
        }
    });
    
    var vbZoomed = btnZoom.style.hasClass("cl-selected");
    
    if (vbZoomed) {
        
        zoomOutConent();
        
        if (floatCtrl) {
            app.getContainer().floatControl(floatCtrl, zoomOutFloatConst);
        }
        
    } else {
        
        zoomInContent();
        
        if (floatCtrl) {
            app.getContainer().floatControl(floatCtrl, zoomInFloatConst);
        }
    }
    
}

/*
 * "로그아웃" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    var dmUserInfo = app.lookup("dmUserInfo");
    //var optUserName = app.lookup("optUserName");
    //var btn2 = app.lookup("btnLogOut");
    
    if (dmUserInfo.getValue("USER_ID") != null && dmUserInfo.getValue("USER_ID") != "") {
        
        util.Submit.send(app, "subUserLogout", function(pbSuccess) {
            if (pbSuccess) {
                location.reload();
            }
        });
        
    } else {
        
        var cmbUserWork = app.lookup("cmbUserWork");
        cmbUserWork.selectItemByLabel("통합 로그인");
        
        var nvbMgMenu = app.lookup("nvbMgMenu");
        var voSelectItem = nvbMgMenu.getItem(0);
        
        var voDvTreeMenu = app.lookup("dvLeftMenu");
        //var vcTreMenu = app.lookup("treMenu");
        var vcGrpMenuWrap = app.lookup("grpMenuWrap");
        var vcGrpTreeMenu = app.lookup("grpTreeMenu");
        //var vcGrpQuickOpen = app.lookup("grpQuickOpen");
        var vcOptMenuTitle = app.lookup("optMenuTitle");
        
        vcGrpTreeMenu.visible = true;
        //vcGrpQuickOpen.visible = false;
        mbSelectHome = false;
        
        console.log("voSelectItem.value 2", voSelectItem.value);
        
        voDvTreeMenu.setFilter("TWO_DEPTH_MENU_ID == '" + voSelectItem.value + "' && MENU_LEVELA_NO != '1' && MENU_LEVELA_NO != '2'");
        //voDvTreeMenu.setFilter("MENU_LEVELA_NO != '1' && MENU_LEVELA_NO != '2'");
        vcOptMenuTitle.value = voSelectItem.label;
        
        vcGrpMenuWrap.redraw();
        
        var dvLoginMenu = app.lookup("dvLoginMenu");
        var selectedMenu = dvLoginMenu.getRow(0);
        
        //var selectedMenu = new cpr.data.Row("label1", "value1", "root");
        //var selectedMenu = {"menuId": 248, "menuNm": "통합 호그인"};
        //selectedMenu.setRowData(rowData);
        
        var appId = "app/sys/UserLogin.clx";
        
        doOpenMenu(appId, selectedMenu);
    }
}

///**
// * 2022-12-09 YouMinsang 여성가족부 임영숙 사무관님 요청으로 다크테마 제거
// * 디폴트 테마에 해당하는 css를 로드합니다. 그 외의 css는 disabled 합니다.
// * 스위칭할 테마를 선택할 때마다 해당 메서드를 실행합니다.
// * @param {String} psSrc Style 경로
// */
//function setTheme(psSrc) {
//    /** @type NodeList */
//    var nodeList = document.getElementsByTagName("link");
//    var vaNodeList = Array.prototype.slice.call(nodeList);
//    vaNodeList.filter(function( /* HTMLDivElement */ each) {
//        return each.rel == "stylesheet" && each.href.indexOf("common-theme") != -1;
//    }).forEach(function( /* HTMLDivElement */ each) {
//        if (each.href.indexOf(psSrc) == -1) {
//            each.disabled = "disabled";
//        } else {
//            each.removeAttribute("disabled");
//        }
//    });
//}

///*
// * 2022-12-07 You Minsang
// * 여성가족부 요청에 따라 사용자 세션 타이머 메인에서 제외(기능은 동일하게 사용)
// * 아웃풋(optToogleTheme)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onOptToogleThemeClick( /* cpr.events.CMouseEvent */ e) {
//    /** 
//     * @type cpr.controls.Output
//     */
//    var optToogleTheme = e.control;
//    
//    // 테마 스위칭 가능하도록 link 속성에 disabled관련 제어
//    var voRootAppIns = app.getRootAppInstance();
//    
//    if (voRootAppIns) {
//        var vsTheme;
//        
//        if (mbBlueTheme) {
//            vsTheme = "theme/dark/common-theme.css";
//            mbBlueTheme = false;
//        } else {
//            vsTheme = "theme/common/common-theme.css";
//            mbBlueTheme = true;
//        }
//        setTheme(vsTheme);
//    }
//}

/*
 * 2022-12-07 You Minsang
 * 여성가족부 요청에 따라 사용자 세션 타이머 메인에서 제외(기능은 동일하게 사용)
 * "사용 연장" 버튼(extend_session)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
//function onExtend_sessionClick( /* cpr.events.CMouseEvent */ e) {
//    /** 
//     * @type cpr.controls.Button
//     */
//    var extend_session = e.control;
//    
//    util.Submit.send(app, "subRefreshSession", function(pbSuccess) {
//        if (pbSuccess) {
//            var dmUserInfo = app.lookup("dmUserInfo");
//            if (!ValueUtil.isNull(dmUserInfo.getValue("USER_ID"))) {
//                latestTime = getCookie("egovLatestServerTime");
//                expireTime = getCookie("egovExpireSessionTime");
//                //startTimer("");
//                init();
//            }
//        }
//    });
//}

/*
 * 내비게이션 바에서 selection-change 이벤트 발생 시 호출.
 * 선택된 Item 값이 저장된 후에 발생하는 이벤트.
 */
function onNvbMgMenuSelectionChange(e) {
    var nvbMgMenu = e.control;
    
    /** 
     * @type cpr.controls.NavigationBar
     */
    var nvbMgMenu = e.control;
    /**@type cpr.data.DataView*/
    var voDvTreeMenu = app.lookup("dvLeftMenu");
    var vcTreMenu = app.lookup("treMenu");
    var vcGrpMenuWrap = app.lookup("grpMenuWrap");
    var vcGrpTreeMenu = app.lookup("grpTreeMenu");
    //var vcGrpQuickOpen = app.lookup("grpQuickOpen");
    var vcOptMenuTitle = app.lookup("optMenuTitle");
    var voSelectItem;
    
    if (e.newSelection.length > 0) {
        voSelectItem = e.newSelection[0];
    }
    
    if (!voSelectItem) return;
    
    if (mbSelectHome) {
        vcGrpTreeMenu.visible = true;
        //vcGrpQuickOpen.visible = false;
        mbSelectHome = false;
    }
    
    console.log("voSelectItem.value", voSelectItem.value);
    
    voDvTreeMenu.setFilter("TWO_DEPTH_MENU_ID == " + voSelectItem.value + " && MENU_LEVELA_NO != '1' && MENU_LEVELA_NO != '2'");
    //voDvTreeMenu.setFilter("MENU_LEVELA_NO != '1' && MENU_LEVELA_NO != '2'");
    
    vcOptMenuTitle.value = voSelectItem.label;
    
    vcGrpMenuWrap.redraw();
}

/*
 * 아웃풋(optUserName)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptUserNameClick(e) {
    var optUserName = e.control;
    
    var cmbUserWork = app.lookup("cmbUserWork");
    cmbUserWork.selectItem(cmbUserWork.getItemCount() - 1);
    
    var nvbMgMenu = app.lookup("nvbMgMenu");
    nvbMgMenu.selectItem(nvbMgMenu.getItemCount() - 1);
    //var nvbItems = nvbMgMenu.getItems();
    //nvbItems[0].click();
    //var voDvTopMenu = app.lookup("dvTopMenu");
    //voDvTopMenu.setFilter("UP_MENU_ID == '1' && MENU_LEVELA_NO =='2'");
    
    var vcGrpTreeMenu = app.lookup("grpTreeMenu");
    //var vcGrpQuickOpen = app.lookup("grpQuickOpen");
    
    vcGrpTreeMenu.visible = true;
    //vcGrpQuickOpen.visible = false;
    
    var voDvTreeMenu = app.lookup("dvLeftMenu");
    voDvTreeMenu.setFilter("TWO_DEPTH_MENU_ID == '2' && MENU_LEVELA_NO != '1' && MENU_LEVELA_NO != '2'");
    
    var vcOptMenuTitle = app.lookup("optMenuTitle");
    var voSelectItem = nvbMgMenu.getItem(0);
    
    vcOptMenuTitle.value = voSelectItem.label;
    
    var treMenu = app.lookup("treMenu");
    var items = treMenu.getItems();
    var vcMenuItem = items[0];
    treMenu.selectItem(0);
    
    toggleMenuItem(vcMenuItem);
    openMenuItem(vcMenuItem);
}

/*
 * 버튼(btnToggle)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnToggleClick(e) {
    var btnToggle = e.control;
    
    var vbChecked = true;
    
    if (btnToggle.style.hasClass("cl-selected")) {
        btnToggle.style.removeClass("cl-selected");
        collapseSideMenu();
        vbChecked = false;
    } else {
        btnToggle.style.addClass("cl-selected");
        expandSideMenu();
        vbChecked = true;
    }
    
    transitionEnd();
    
    localStorage.setItem("isToggle", vbChecked);
}

/*
 * 버튼(btnScale)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnScaleClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnScale = e.control;
    
    app.lookup("cmbZoom").selectItemByValue(100);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbZoomSelectionChange(e) {
    var cmbZoom = e.control;
    
    var vnZoomVal = Number(cmbZoom.value);
    var vcMdiCn = app.lookup("mdiCn");
    
    mnZoomRate = vnZoomVal;
    
    vcMdiCn.getTabItems().forEach(function(tabItem) {
        /** @type cpr.controls.EmbeddedApp */
        var EmbeddedApp = tabItem.content;
        
        setZoom(EmbeddedApp, vnZoomVal);
    });
}

/**
 * 화면 배율 조정
 * @param {cpr.controls.EmbeddedApp} poEmbApp
 * @param {Number} pnZoomRate
 */
function setZoom(poEmbApp, pnZoomRate) {
    
    /** @type cpr.controls.EmbeddedApp */
    var EmbeddedApp = poEmbApp;
    
    var voContainer = EmbeddedApp.getEmbeddedAppInstance().getContainer();
    var vnZoomRate = Number(pnZoomRate);
    var vnScale = (pnZoomRate / 100).toFixed(1);
    
    voContainer.style.css({
        "transform": "scale3d(" + vnScale.toString() + ", " + vnScale.toString() + ", 1)",
        "transform-origin": "0 0"
    });
    
    if (vnZoomRate < 100) {
        voContainer.style.css({
            width: "100%",
            height: "100%"
        });
        if (vnZoomRate == 70) {
            EmbeddedApp.style.css({
                width: "143%",
                height: "143%"
            });
        } else if (vnZoomRate == 80) {
            EmbeddedApp.style.css({
                width: "125%",
                height: "125%"
            });
        } else if (vnZoomRate == 90) {
            EmbeddedApp.style.css({
                width: "111%",
                height: "111%"
            });
        }
    } else {
        EmbeddedApp.style.css({
            width: "100%",
            height: "100%"
        });
        
        if (vnZoomRate == 100) {
            voContainer.style.css({
                width: "100%",
                height: "100%"
            });
        } else if (vnZoomRate == 110) {
            voContainer.style.css({
                width: "90.9%",
                height: "90.9%"
            });
        } else if (vnZoomRate == 120) {
            voContainer.style.css({
                width: "83.3%",
                height: "83.3%"
            });
        } else if (vnZoomRate == 130) {
            voContainer.style.css({
                width: "76.9%",
                height: "76.9%"
            });
        }
    }
    
    EmbeddedApp.redraw();
}

/*
 * 아웃풋(optZoomOut)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptZoomOutClick(e) {
    var optZoomOut = e.control;
    
    var vcCmbZoom = app.lookup("cmbZoom");
    var voSeltItem = vcCmbZoom.getSelectionFirst();
    var vnSeltIdx = vcCmbZoom.getIndex(voSeltItem);
    
    if (vnSeltIdx > 0) {
        vcCmbZoom.selectItem(vnSeltIdx - 1);
    }
}

/*
 * 아웃풋(optZoomIn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptZoomInClick(e) {
    var optZoomIn = e.control;
    
    var vcCmbZoom = app.lookup("cmbZoom");
    var vnItemCnt = vcCmbZoom.getItemCount();
    var voSeltItem = vcCmbZoom.getSelectionFirst();
    var vnSeltIdx = vcCmbZoom.getIndex(voSeltItem);
    
    if (vnSeltIdx + 1 < vnItemCnt) {
        vcCmbZoom.selectItem(vnSeltIdx + 1);
    }
}

exports.closeSelectMdiItem = function() {
    
    var vcMdi = app.lookup("mdiCn");
    var voItem = vcMdi.getSelectedTabItem();
    vcMdi.close(voItem);
}

/*
 * 아웃풋(asideLogo)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onAsideLogoClick(e){
    var asideLogo = e.control;
    
    // 로고 클릭시 홈화면 클릭
    app.lookup("btnDfItem").click();    
}

// 메뉴 선택시 또는 탭 변경시 메뉴의 CRUD 권한을 dmUserInfo 에 넣음.
function addMenuAuth(menuNo) {
    var dsMenuList = app.lookup("dsMenuList");
    var dmUserInfo = app.lookup("dmUserInfo");
    
    dmUserInfo.setValue("INQ_BUTTON_USE_YN", "");
    dmUserInfo.setValue("DTL_INQ_BUTTON_USE_YN", "");
    dmUserInfo.setValue("INITL_BUTTON_USE_YN", "");
    dmUserInfo.setValue("REG_BUTTON_USE_YN", "");
    dmUserInfo.setValue("MDFCN_BUTTON_USE_YN", "");
    dmUserInfo.setValue("DEL_BUTTON_USE_YN", "");
    dmUserInfo.setValue("MNG_BUTTON_USE_YN", "");
    
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        var menu = dsMenuList.getRowData(i);
        if (menu["MENU_NO"] == menuNo) {
            dmUserInfo.setValue("INQ_BUTTON_USE_YN", menu["INQ_BUTTON_USE_YN"]);
            dmUserInfo.setValue("DTL_INQ_BUTTON_USE_YN", menu["DTL_INQ_BUTTON_USE_YN"]);
            dmUserInfo.setValue("INITL_BUTTON_USE_YN", menu["INITL_BUTTON_USE_YN"]);
            dmUserInfo.setValue("REG_BUTTON_USE_YN", menu["REG_BUTTON_USE_YN"]);
            dmUserInfo.setValue("MDFCN_BUTTON_USE_YN", menu["MDFCN_BUTTON_USE_YN"]);
            dmUserInfo.setValue("DEL_BUTTON_USE_YN", menu["DEL_BUTTON_USE_YN"]);
            dmUserInfo.setValue("MNG_BUTTON_USE_YN", menu["MNG_BUTTON_USE_YN"]);
            break;
        }
    }
    
    //console.log("dmUserInfo", dmUserInfo.getDatas());
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbUserInstSelectionChange(e){
    console.log("### onCmbUserInstSelectionChange: init...");
    var cmbUserInst = e.control;
    
    // 선택된 기관권한 업데이트
    var dmInstAuthInfo = app.lookup("dmInstAuthInfo");
    
    /** @type cpr.data.IDataRow */
    var voInstAuthInfo = util.DataSet.findRow(app, "dsInstAuthList", "INST_NO == '" + cmbUserInst.value + "'");
    dmInstAuthInfo.build(voInstAuthInfo.getRowData());
    console.log("=== 선택된 기관권한: ", dmInstAuthInfo.getDatas());
    
    var vsCurrInstVal = app.lookup("dmUserInfo").getValue("INST_NO");
    var vsInstNoVal = voInstAuthInfo.getValue("INST_NO");
    
    if (vsCurrInstVal != vsInstNoVal) {
        console.log("=== 기관권한 업데이트 처리...");
        
        // 선택된 기관 권한 정보 사용자 정보에 설정
        util.DataMap.setValue(app, "dmUserInfo", "INST_NO", dmInstAuthInfo.getValue("INST_NO"));
        util.DataMap.setValue(app, "dmUserInfo", "INST_NM", dmInstAuthInfo.getValue("INST_NM"));
        util.DataMap.setValue(app, "dmUserInfo", "INST_TYPE_SE_CD", dmInstAuthInfo.getValue("INST_TYPE_SE_CD"));
        util.DataMap.setValue(app, "dmUserInfo", "UNT_TASKWK_SE_CD", dmInstAuthInfo.getValue("UNT_TASKWK_SE_CD"));
        util.DataMap.setValue(app, "dmUserInfo", "GROUP_AUTHRT_SE_CD", dmInstAuthInfo.getValue("GROUP_AUTHRT_SE_CD"));
        util.DataMap.setValue(app, "dmUserInfo", "AUTHRT_SE_CD", dmInstAuthInfo.getValue("AUTHRT_SE_CD"));
        
        /** @type cpr.data.DataMap */
        var userInfo = util.Auth.getUserInfo(app);
        console.log("=== 업데이트 된 사용자 정보:", userInfo.getDatas());
        
        // 기관 권한 세션 업데이트 서브미션 호출
        doUpdate("INST_AUTH_SESSION", function(pbSuccess) {
            if (pbSuccess) {
                var subSetInstAuth = app.lookup("subSetInstAuth");
                var resultYn = subSetInstAuth.getMetadata("RESULT_OK");
                var resultMsg = "";
                if (resultYn == "N") {
                    resultMsg = subSetInstAuth.getMetadata("RESULT_MSG");
                    util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                        
                    });
                } else {
                    console.log("기관권한 세션 업데이트 성공");
                    
                    // 선택된 기관권한 정보 조회 테스트
                    var voInstAuthInfo = util.Auth.getInstAuthInfo(app);
                    console.log("선택된 기관권한 정보: ",voInstAuthInfo.getDatas());
                    
                    // TODO: 세션 스토리지 업데이트 구현 필요! (프론트 동기화)
                    
                    // 대시보드 Reload
                    var vsUpMenuId = app.lookup("cmbUserWork").value;
                    loadDashBoard(vsUpMenuId);
        
                    // 시스템 전환시 첫번째 네비게이션 메뉴 오픈
                    var vcNvbMgMenu = app.lookup("nvbMgMenu");
                    if (vcNvbMgMenu.getItemCount() > 0) {                
                        vcNvbMgMenu.selectItem(0);
                    }
                    
                    util.Control.redraw(app, ["grpHeader", "grpMenuWrap"]);
                    
                    // 열려 있는 탭 전부 닫기
                    closeAllTab();
                    
                    /* 디폴트 탭 아이템 선택 스타일 설정 */
                    var vcBtnDfItem = app.lookup("btnDfItem");
                    var vbSelcted = vcBtnDfItem.style.hasClass("cl-selected");
                    if (vbSelcted == false) {
                        vcBtnDfItem.style.addClass("cl-selected");
                    }
                    
                    // 메뉴 목록 Reload
//                    doMenuList();
                }
            }
        });
    }
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbUserWorkBeforeSelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbUserWork = e.control;
    
    var vsNewVal = e.newSelection[0].value;
    console.log("=== onCmbUserWorkBeforeSelectionChange: ", {
        "MENU_NO" : e.newSelection[0].value,
        "MENU_NM" : e.newSelection[0].label
    });
    
    var dmTopMenu = app.lookup("dmTopMenu");
    dmTopMenu.setValue("TOP_MENU_ID", vsNewVal);
    
    util.Submit.send(app, "subTopMenu", function(pbSuccess) {
        if (pbSuccess) {
            var untTaskwk = dmTopMenu.getValue("UNT_TASKWK");
            
            var dmUserInfo = app.lookup("dmUserInfo");
            dmUserInfo.setValue("UNT_TASKWK", untTaskwk);
            dmUserInfo.setValue("TOP_MENU_NO", vsNewVal);
        }
    });
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbUserInstBeforeSelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbUserInst = e.control;
}

/*
 * "시스템문의사항" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgSysQnaBrd/itgSysQnaBrdList", "시스템문의사항", function(){
        
    });
    
}
