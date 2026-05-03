/************************************************
 * appHeader.js
 * Created at 2022. 1. 3. 오후 4:05:43.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

var mbCollapsed = false;
var mnAppHeaderHeihgt = 30; // 앱 헤더 height 30px

var mnOriginSearchtRctHeight;
var mnOriginRootSpacing;

/**
 * 화면 하단에 float group 지정  
 * @param {String} psFloatGrpId
 */
function floatBottomBtn(psFloatGrpId) {
    
    //상위 appInstance를 가지고 온다. 
    var voApp = app.getHostAppInstance();
    
    if (voApp == null) return;
    
    /** @type cpr.controls.Container */
    var voGrpFlotButton = voApp.lookup(psFloatGrpId);
    
    if (voGrpFlotButton == null || voGrpFlotButton == undefined) return;
    
    var voParentsHostApp = voApp.getHostAppInstance();
    
    // 부모가 다이얼로그 화면이면 플로팅 예외 임베디드 앱으로 호출하는 화면에서 버튼을 주관한다.
    if (util.Dialog.isPopup(voParentsHostApp)) {
        voGrpFlotButton.visible = false;
        return;
    }
    
    var vnGrpFlotBtnHeight;
    
    if (voGrpFlotButton.isFloated()) {
        
        vnGrpFlotBtnHeight = voGrpFlotButton.getActualRect().height + "px";
        
    } else {
        //부모 그룹을 찾는다.    
        /** @type cpr.controls.Container */
        var voParentContainer = voGrpFlotButton.findParent(function(pctrl) {
            if (pctrl instanceof cpr.controls.Container)
                return true;
            else return false;
            
        }, false);
        
        if (voParentContainer.getLayout() instanceof cpr.controls.layouts.VerticalLayout) {
            var voContn = voParentContainer.getConstraint(voGrpFlotButton);
            
            var vaChildCtrl = voParentContainer.getAllRecursiveChildren();
            var vbHasPageIdx = false;
            
            vaChildCtrl.forEach(function(each) {
                if (each instanceof cpr.controls.UDCBase) {
                    if (each.type == "udc.com.comPageindex") vbHasPageIdx = true;
                };
            });
            
            vnGrpFlotBtnHeight = voContn.height;
            
            if (vbHasPageIdx) {
                // bottom margin -25px
                var vsOptHeight = (Number(vnGrpFlotBtnHeight.replace("px", "")) - 25) + "px";
            } else {
                // bottom margin -20px
                var vsOptHeight = (Number(vnGrpFlotBtnHeight.replace("px", "")) - 20) + "px";
            }
            
            var voTemp = new cpr.controls.Output("");
            voParentContainer.addChild(voTemp, {
                height: vsOptHeight
            });
            
        } else {
            
            return;
        }
    }
    
    var voFloatCont = {
        bottom: "0px",
        left: "0px",
        width: "100%",
        height: vnGrpFlotBtnHeight
    };
    
    setupBottomFix(voApp, voGrpFlotButton, voFloatCont);
    
}

/**
 * 플로팅 및 위치 유지
 * @param {cpr.core.AppInstance} poApp
 * @param {cpr.controls.UIControl} control
 * @param {
 *   left?: Number,
 *   right?: Number,
 *   bottom?: Number,
 *   height: Number
 * } options
 */
function setupBottomFix(poApp, control, options) {
    options = _.extend({
        left: 0,
        right: 0,
        bottom: 0
    }, options);
    
    // 컨테이너에 플로팅 
    poApp.getContainer().floatControl(control, {
        "top": cpr.utils.Util.template("calc(100% - ${height} - ${bottom})", options),
        "left": options.left,
        "right": options.right,
        "height": options.height
    });
    
    // 스크롤 시 플로팅 컨트롤 위치 재설정
    poApp.getContainer().addEventListener("scroll", function(e) {
        var position = poApp.getContainer().getViewPortRect();
        control.style.css("transform", cpr.utils.Util.template("translate3d(${x}px, ${y}px, 0px)", {
            x: position.x,
            y: position.y
        }))
        cpr.core.DeferredUpdateManager.INSTANCE.update()
    });
}

function setAppTitle() {
    var vcOptAppTitle = app.lookup("optAppTitle");
    vcOptAppTitle.value = app.getAppProperty("title");
}
exports.setAppTitle = setAppTitle;

/*
 * Body에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 * app 초기화 내역
 * - 1. 그리드 초기화 (util.Grid.init)
 *      관련 앱 속성 : gridIds
 * - 2. 그리드와 연결된 입력 폼레이아웃 초기화 (util.FreeForm.init)
 *      관련 앱 속성 : freeformIds
 * - 3. 조회조건 그룹 초기화 (util.Group.initSearchBox)
 *     관련 앱 속성 : searchBoxId
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 어플리케이션 메뉴 정보
    var voMenuInfo = util.Auth.getMenuInfo(app);
    
    // 어플리케이션 타이틀 셋팅
    var vcPgmTitle = app.lookup("ipbPgmId");
    var vcOptAppTitle = app.lookup("optAppTitle");
    
    // 자동조회 사용여부 속성적용
    if (!app.getAppProperty("useAutoReSearch")) {
        app.getHostAppInstance().setAppProperty("_autoSearch", "N");
    }
    
    // 버튼 사용여부 체크
    var vcGrpRight = app.lookup("grpRight");
    var vbUseBtnHelp = app.getAppProperty("useBtnHelp");
    var vbUseBtnBookMark = app.getAppProperty("useBtnBookMark");
    var vbUseBtnCollapseSearch = app.getAppProperty("useBtnCollapseSearchBox");
    
    var voHostApp = app.getHostAppInstance();
    var voHost = app.getHost();
    
    if (!voHostApp) return;
    
    var vsSearchBoxId = app.getAppProperty("searchBoxId") != null ? app.getAppProperty("searchBoxId") : "grpSearch";
    
    if (!util.Dialog.isPopup(voHostApp)) {
        
        // 북마크 표시 여부
        if (voHost.visible) {
            if (!vbUseBtnBookMark) {
                vcGrpRight.getLayout().setColumnVisible(2, false);
                
            } else {
                
                util.Submit.send(app, "subCheckBookmark", function(pbSuccess) {
                    if (pbSuccess) {
                        var dmCheckBookmark = app.lookup("dmCheckBookmark");
                        var checkResult = dmCheckBookmark.getValue("checkResult");
                        var btnBookMark = app.lookup("btnBookMark");
                        
                        if (checkResult > 0) {
                            btnBookMark.style.removeClass("btn-book-mark-unselect");
                            btnBookMark.style.addClass("btn-book-mark-select");
                        } else {
                            btnBookMark.style.removeClass("btn-book-mark-select");
                            btnBookMark.style.addClass("btn-book-mark-unselect");
                        }
                    }
                });
            }
        } else {
            vcGrpRight.getLayout().setColumnVisible(2, false);
        }
        
        if (app.getRootAppInstance().hasAppMethod("getMenuPath")) {
            
            var vsCallPage = voMenuInfo.get("URL_ADDR");
            var vsMenuId = voMenuInfo.get("MENU_NO");
            
            if (!vsCallPage) return;
            
            vsCallPage = vsCallPage.replace(".clx", "");
            vsCallPage = vsCallPage.substring(vsCallPage.lastIndexOf("/") + 1, vsCallPage.length);
            vcPgmTitle.value = vsCallPage;
            if (voHostApp.targetScreen.name == "mobile" || voHostApp.targetScreen.name == "tablet") {
                util.Control.setVisible(app, false, "ipbPgmId");
            }
            
            var vcGrpMenuPath = app.lookup("grpMenuPath");
            var voDmMenuNaviPath = app.getRootAppInstance().callAppMethod("getMenuPath", vsMenuId);
            var vsMenuNaviPath = "";
            if (voDmMenuNaviPath) {
                
                var vaMenuNaviPathId = voDmMenuNaviPath.get("MENU_PATH_ID");
                var vaMenuNaviPathNm = voDmMenuNaviPath.get("MENU_PATH_NM");
                var vcGrpMenuPathLayout = vcGrpMenuPath.getLayout();
                
                var vaCols = vaMenuNaviPathId.map(function(each) {
                    return "10px";
                });
                
                if (ValueUtil.isNull(app.getAppProperty("title"))) {
                    // 타이틀 셋팅
                    // vcOptAppTitle.value = vaMenuNaviPathNm[vaMenuNaviPathId.length - 1]; (기존위 주석) 
                    
                    /* 2022-09-21 YOO.CHI.HOON
                                                         리스트에서는 루트 메뉴경로를 찾아 현재메뉴 헤더값으로 TITLE이 대입이 되나 상세페이지에서는 메뉴헤더값을 가져오는 경로를
                                                         찾지못해 NULL로 확인되어 현재 열려있는 메뉴 헤더값으로 바로 타이틀 대입변경
                                                         메뉴 path를 가지고 오지 못하여 null로 셋팅됨
                    */
                    vcOptAppTitle.value = voMenuInfo.get("MENU_NM");
                } else {
                    vcOptAppTitle.value = app.getAppProperty("title");
                }
                
                vaCols.unshift("1fr");
                vcGrpMenuPathLayout.setColumns(vaCols);
                
                vaMenuNaviPathId.some(function(cos, idx) {
                    var vcBtnMenuPath = new cpr.controls.Button(cos);
                    var vsPathNm = vaMenuNaviPathNm[idx];
                    
                    vcBtnMenuPath.style.addClass("btn-menu-path");
                    vcBtnMenuPath.value = vsPathNm;
                    
                    vsMenuNaviPath = vsMenuNaviPath + vsPathNm + (idx < (vaMenuNaviPathId.length - 1) ? "  >  " : "");
                    if (idx == vaMenuNaviPathId.length - 1) {
                        vcBtnMenuPath.style.addClass("last-menu-path");
                        vcBtnMenuPath.tooltip = vsCallPage;
                    }
                    
                    vcBtnMenuPath.addEventListener("click", function(e) {
                        var menuId = vaMenuNaviPathId[0] + "_" + cos;
                        app.getRootAppInstance().callAppMethod("doMenuPath", menuId);
                        
                        var btnToggle = app.getRootAppInstance().lookup("btnToggle");
                        if (!btnToggle.style.hasClass("cl-selected")) {
                            btnToggle.click();
                        }
                    });
                    
                    vcGrpMenuPathLayout.setColumnAutoSizing(idx + 1, true);
                    
                    vcGrpMenuPath.addChild(vcBtnMenuPath, {
                        "colIndex": idx + 1,
                        "rowIndex": 0
                    });
                });
                
                app.getHostAppInstance().setAppProperty("_menuNaviPath", vsMenuNaviPath);
            }
        } else {
            util.Control.setVisible(app, false, ["grpMenuPath", "optUnitTitle"]);
        }
    } else {
        
        // 팝업일경우 즐겨찾기 기능 기본적으로 숨김
        vcGrpRight.getLayout().setColumnVisible(2, false);
        
        var vsTitleNm = voHostApp.app.title;
        
        if (!ValueUtil.isNull(vsTitleNm)) {
            var vcGrpMenuPath = app.lookup("grpMenuPath");
            var vcGrpMenuPathLayout = vcGrpMenuPath.getLayout();
            vcGrpMenuPathLayout.setColumns(["10px"]);
            var vcBtnTitle = new cpr.controls.Button(voHostApp.app.id + "_pop");
            
            vcBtnTitle.value = vsTitleNm;
            vcBtnTitle.style.addClass("btn-menu-path");
            vcGrpMenuPathLayout.setColumnAutoSizing(0, true);
            vcGrpMenuPath.addChild(vcBtnTitle, {
                "colIndex": 0,
                "rowIndex": 0
            });
        } else {
            util.Control.setVisible(app, false, ["grpMenuPath", "optUnitTitle"]);
        }
    }
    
    //var vsHelpAtfiNo = voMenuInfo.get("HELP_ATFINO");
    var vsHelpFileNm = voMenuInfo.get("HELP_FILE_NM");
    
    // 도움말 버튼 셋팅(도움말이 존재하나 개발자가 임의로 숨기는 경우를 고려하여 해당 옵션은 살림)    
    if (!ValueUtil.isNull(vsHelpFileNm)) {
        if (vbUseBtnHelp) {
            vcGrpRight.getLayout().setColumnVisible(1, true);
        } else {
            vcGrpRight.getLayout().setColumnVisible(1, false);
        }
    }
    
    // 조회조건 접기 버튼 셋팅 
    if (vbUseBtnCollapseSearch) {
        vcGrpRight.getLayout().setColumnVisible(3, true);
    } else {
        vcGrpRight.getLayout().setColumnVisible(3, false);
    }
    
    // 하단 버튼 그룹 플로팅
    var vcFloatGrpId = app.getAppProperty("floatBoxIds");
    
    if (!ValueUtil.isNull(vcFloatGrpId)) {
        floatBottomBtn(vcFloatGrpId);
    }
    
    // 피벗 그리드 및 기타 그리드에서 그리드 초기화를 사용하지 않을경우 예외처리
    if (app.getAppProperty("gridIds") != "null") {
        //그리드 초기화
        //그리드ID가 지정되지 않으면 화면 내의 모든 그리드를 대상으로 초기화 작업을 수행한다.
        var vaGridIds = [];
        if (!ValueUtil.isNull(app.getAppProperty("gridIds"))) {
            vaGridIds = ValueUtil.split(app.getAppProperty("gridIds"), ",");
        } else {
            vaGridIds = util.Group.getAllChildrenByType(voHostApp, "grid");
        }
        
        var vsIsAutoSelect = app.getAppProperty("isAutoSelect");
        var vbIsNotColumnSortable = app.getAppProperty("isNotColumnSortable");
        
        if (vsIsAutoSelect) {
            if (vaGridIds.length > 1) { // 화면에 그리드가 1개 이상일 경우 auto select 방지
                vsIsAutoSelect = false;
            }
        }
        
        util.Grid.init(voHostApp, vaGridIds, vbIsNotColumnSortable, vsIsAutoSelect);
    }
    
    //프리폼 초기화
    var vaFreeformIds = [];
    if (!ValueUtil.isNull(app.getAppProperty("freeformIds"))) {
        vaFreeformIds = ValueUtil.split(app.getAppProperty("freeformIds"), ",");
    } else {
        var tempForms = util.Group.getAllChildrenByType(voHostApp, "container", null, true);
        var vaSearchBoxIds = ValueUtil.split(vsSearchBoxId, ",");
        tempForms.forEach(function(each) {
            /**@type cpr.controls.Container*/
            var form = each;
            if (vaSearchBoxIds.indexOf(form.id) == -1 && form.getLayout() instanceof cpr.controls.layouts.FormLayout &&
                form.style.getClasses().indexOf(util.FreeForm._FORM_LAYOUT_CSS) != -1) {
                if (util.Group.getBindDataSet(app, form) != null) {
                    vaFreeformIds.push(form.id);
                }
            }
        });
    }
    util.FreeForm.init(voHostApp, vaFreeformIds);
    
    //데이터 그룹 	
    var vsGrpDataBoxId = app.getAppProperty("groupBoxIds");
    var vaGrpDataBoxIds = vsGrpDataBoxId != null ? ValueUtil.split(vsGrpDataBoxId, ",") : ["grpData"];
    
    for (var i = 0, len = vaGrpDataBoxIds.length; i < len; i++) {
        /**@type cpr.controls.Container*/
        var hostGrpData = voHostApp.lookup(vaGrpDataBoxIds[i]);
        if (hostGrpData != null) {
            
            if (hostGrpData.getLayout() instanceof cpr.controls.layouts.FormLayout) {
                /**@type cpr.controls.layouts.FormLayout*/
                hostGrpData.getLayout().userResizingMode = "none";
                
                // 스플리터 컴포넌트를 사용한 폼 레이아웃 resize 체크
                var vaChildCtrl = hostGrpData.getAllRecursiveChildren(false);
                if (vaChildCtrl) {
                    vaChildCtrl.forEach(function(ctrl) {
                        if (ctrl.type == "udc.com.comFormSplit") {
                            var vcParentGrp = ctrl.getParent();
                            
                            hookFormResize(hostGrpData, function() {
                                var vnHostGrpWidth = hostGrpData.getActualRect().width;
                                var vnParentColIdx = hostGrpData.getConstraint(vcParentGrp).colIndex;
                                var vaHostCols = hostGrpData.getLayout().getColumns();
                                /**@type String*/
                                var vsParentColWidth = vaHostCols[vnParentColIdx];
                                
                                if (vsParentColWidth.indexOf("px") == -1) {
                                    vsParentColWidth = vsParentColWidth.replace("fr", "");
                                } else {
                                    vsParentColWidth = vsParentColWidth.replace("px", "");
                                }
                                
                                if (Math.ceil(vsParentColWidth) < 18) { // spacing 5px, comFormSplit 10px 기준(최소 컨텐츠크기 3px)			        	           
                                    var vnRightWidth = (vnHostGrpWidth - 18 - 5) + "fr";
                                    var vaCols = ["18fr", vnRightWidth];
                                    
                                    hostGrpData.getLayout().setColumns(vaCols);
                                }
                            });
                        }
                    });
                }
            }
            break;
        }
    }
    
    //조회조건 그룹 초기화
    var vsGroupBoxId = app.getAppProperty("groupBoxIds");
    var vaGroupBoxIds = vsGroupBoxId != null ? ValueUtil.split(vsGroupBoxId, ",") : ["grpData"];
    if (!ValueUtil.isNull(vsSearchBoxId)) {
        var pbExist = false;
        for (var i = 0, len = vaGroupBoxIds.length; i < len; i++) {
            if (voHostApp.lookup(vaGroupBoxIds[i]) != null) {
                pbExist = true;
                break;
            }
        }
        if (pbExist) {
            util.Group.initSearchBox(voHostApp, vsSearchBoxId, vaGroupBoxIds);
        }
    }
    
    //조회조건 확대/축소 초기 영역 Height
    /**@type cpr.controls.Container*/
    var vcSearchBox = voHostApp.lookup(ValueUtil.split(vsSearchBoxId, ",")[0]);
    if (vcSearchBox == null) {
        // 조회조건 없을시 접기버튼 숨김
        vcGrpRight.getLayout().setColumnVisible(3, false);
        
    } else {
        var hostContainer = voHostApp.getContainer();
        var hostLayout = hostContainer.getLayout();
        
        // 렌더링 완료 후 조회조건 그룹 height 반환 
        cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
            if (hostLayout instanceof cpr.controls.layouts.VerticalLayout || hostLayout instanceof cpr.controls.layouts.FormLayout) {
                //초기 조회 그룹 높이(Height)           
                mnOriginSearchtRctHeight = vcSearchBox.getActualRect().height;
                
                mnOriginRootSpacing = hostLayout.spacing == null ? 20 : hostLayout.spacing;
            }
        });
        
    }
}

/*
 * 버튼(btnCollapse)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCollapseClick( /* cpr.events.CMouseEvent */ e) {
    var hostApp = app.getHostAppInstance();
    var hostContainer = hostApp.getContainer();
    var hostLayout = hostContainer.getLayout();
    var vsSearchBoxId = app.getAppProperty("searchBoxId");
    var vsDataBoxId = app.getAppProperty("groupBoxIds");
    
    if (!hostLayout instanceof cpr.controls.layouts.VerticalLayout) return;
    
    vsSearchBoxId = vsSearchBoxId != null ? vsSearchBoxId : "grpSearch";
    vsDataBoxId = vsDataBoxId != null ? vsDataBoxId : "grpData";
    
    /** @type cpr.controls.Container */
    var vcSearchBox = hostApp.lookup(ValueUtil.split(vsSearchBoxId, ",")[0]);
    if (vcSearchBox == null) return;
    
    /** @type cpr.controls.Container */
    var vcGroupBox = hostApp.lookup(ValueUtil.split(vsDataBoxId, ",")[0]);
    if (vcGroupBox == null) return;
    
    /** @type cpr.controls.Container */
    var vcRootContCtrl = app.getHost().getParent();
    if (vcRootContCtrl == null) return;
    
    var vnGroupBoxRctHeight = vcGroupBox.getActualRect().height;
    var vsGropBoxConsHeight = vcRootContCtrl.getConstraint(vcGroupBox)["height"];
    var vnCallapseHeight = Number(vsGropBoxConsHeight.substring(vsGropBoxConsHeight.indexOf("-") + 1, vsGropBoxConsHeight.indexOf("p")).trim());
    var btnCollapse = e.control;
    
    if (mbCollapsed === false) {
        btnCollapse.style.removeClass("btn-expand-search-box");
        btnCollapse.style.addClass("btn-collapse-search-box");
        
        //조회조건 영역 접기
        vcSearchBox.visible = false;
        
        var vnUpdateHeight = vnCallapseHeight - (mnOriginSearchtRctHeight + mnOriginRootSpacing);
        var vnUpdateContsHeight = "calc(100% - " + vnUpdateHeight + "px)";
        
        vcRootContCtrl.updateConstraint(vcGroupBox, {
            height: vnUpdateContsHeight
        });
        
        mbCollapsed = true;
    } else {
        
        btnCollapse.style.removeClass("btn-collapse-search-box");
        btnCollapse.style.addClass("btn-expand-search-box");
        
        //조회조건 영역 펼치기
        vcSearchBox.visible = true;
        
        var vnUpdateHeight = vnCallapseHeight + (mnOriginSearchtRctHeight + mnOriginRootSpacing);
        var vnUpdateContsHeight = "calc(100% - " + vnUpdateHeight + "px)";
        
        vcRootContCtrl.updateConstraint(vcGroupBox, {
            height: vnUpdateContsHeight
        });
        
        mbCollapsed = false;
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property == "floatBoxIds") {
        if (e.newValue != "") {
            floatBottomBtn(e.newValue);
        }
    } else if (e.property == "originSearchtRctHeight") {
        mnOriginSearchtRctHeight = e.newValue;
    }
}

/*
 * 버튼(btnHelp)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnHelpClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnHelp = e.control;
    
    var event = new cpr.events.CAppEvent("help-click");
    app.dispatchEvent(event);
    
    // 어플리케이션 메뉴 정보
    var voMenuInfo = util.Auth.getMenuInfo(app);
    //var vsHelpAtfiNo = voMenuInfo.get("HELP_ATFINO");
    var vsHelpFileNm = voMenuInfo.get("HELP_FILE_NM");
    
    if (ValueUtil.isNull(vsHelpFileNm)) {
        util.Msg.alert(app, "도움말이 존재하지 않습니다.");
    }
    
    var voParam = {
        "MENU_NM": voMenuInfo.get("MENU_NM"),
        "ATFINO": voMenuInfo.get("HELP_ATFINO")        
    }
   
    util.Dialog.windowOpen(app, "app/com/etc/helpContent", voParam, 1200, 900);
    
}

/*
 * 버튼(btnBookMark)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnBookMarkClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnBookMark = e.control;
    
    var vbUseBookMark = btnBookMark.style.hasClass("btn-book-mark-unselect");
    
    if (vbUseBookMark) {
        btnBookMark.style.removeClass("btn-book-mark-unselect");
        btnBookMark.style.addClass("btn-book-mark-select");
    } else {
        btnBookMark.style.removeClass("btn-book-mark-select");
        btnBookMark.style.addClass("btn-book-mark-unselect");
    }
    
    // 마이페이지 기능 적용
    var event = new cpr.events.CAppEvent("bookMark-click");
    app.dispatchEvent(event);
    
    util.Submit.send(app, "subBookmark", function(pbSuccess) {
        if (pbSuccess) {
            var voUserAuth = util.Auth.getUserInfo(app);
            if (voUserAuth) {
                util.getMainApp(app).callAppMethod("doMenuList");
            }
        }
    });
    
}